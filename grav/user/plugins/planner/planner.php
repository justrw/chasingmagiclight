<?php
namespace Grav\Plugin;

use Composer\Autoload\ClassLoader;
use Grav\Common\Plugin;
use Grav\Common\Uri;
use RocketTheme\Toolbox\Event\Event;

/**
 * JSON data API for the Trip Designer app (/app).
 *
 * Backs trips + per-trip calendar events / locations / shot list / to-dos,
 * plus each user's personal gear catalog, as Flex directories under
 * user/data/planner/*. Every trip-scoped record carries `owner` (username)
 * and `visibility` (private|shared); a user sees a record if they own it or
 * it's shared and they're a member of its trip. See CLAUDE.md / project
 * memory for the full data model discussion this implements.
 */
class PlannerPlugin extends Plugin
{
    /** Registers user/plugins/planner/blueprints/ under the blueprints:// stream. */
    public $features = [
        'blueprints' => 100,
    ];

    /** @var array<string,string> Flex type => nothing extra needed, key doubles as directory name. */
    private const TRIP_SCOPED_TYPES = ['events', 'locations', 'shots', 'todos', 'gear-selections'];

    public static function getSubscribedEvents(): array
    {
        return [
            'onPagesInitialized' => ['onPagesInitialized', 0],
        ];
    }

    public function onPagesInitialized(): void
    {
        /** @var Uri $uri */
        $uri = $this->grav['uri'];
        $path = $uri->path();

        if (strpos($path, '/planner-api/') !== 0) {
            return;
        }

        $this->dispatch(substr($path, strlen('/planner-api/')));
        exit;
    }

    private function dispatch(string $route): void
    {
        header('Content-Type: application/json');

        $user = $this->grav['user'];
        if (!$user->authenticated) {
            $this->respond(401, ['error' => 'Not authenticated']);
            return;
        }

        $method = $_SERVER['REQUEST_METHOD'];
        $segments = array_values(array_filter(explode('/', trim($route, '/')), 'strlen'));
        $body = null;
        if (in_array($method, ['POST', 'PATCH', 'PUT'], true)) {
            $raw = file_get_contents('php://input');
            $body = $raw ? json_decode($raw, true) : [];
            if (!is_array($body)) {
                $this->respond(400, ['error' => 'Invalid JSON body']);
                return;
            }
        }

        try {
            $this->route($method, $segments, $body, $user->username);
        } catch (\Throwable $e) {
            $this->respond(500, ['error' => $e->getMessage()]);
        }
    }

    private function route(string $method, array $segments, ?array $body, string $me): void
    {
        // /me
        if ($segments[0] === 'me' && count($segments) === 1 && $method === 'GET') {
            $this->respond(200, ['username' => $me]);
            return;
        }

        // /logout
        if ($segments[0] === 'logout' && count($segments) === 1 && $method === 'POST') {
            $this->grav['login']->logout(['remember_me' => true]);
            $this->respond(200, ['ok' => true]);
            return;
        }

        // /trips
        if ($segments[0] === 'trips' && count($segments) === 1) {
            if ($method === 'GET') {
                $this->listTrips($me);
                return;
            }
            if ($method === 'POST') {
                $this->createTrip($body, $me);
                return;
            }
        }

        // /gear-catalog[/:id]  (personal, not trip-scoped)
        if ($segments[0] === 'gear-catalog') {
            $this->handlePersonalCollection('gear-catalog', $method, $segments, $body, $me);
            return;
        }

        // /trips/:tripId/:type
        if ($segments[0] === 'trips' && count($segments) === 3 && in_array($segments[2], self::TRIP_SCOPED_TYPES, true)) {
            [, $tripId, $type] = $segments;
            if ($method === 'GET') {
                $this->listTripScoped($type, $tripId, $me);
                return;
            }
            if ($method === 'POST') {
                $this->createTripScoped($type, $tripId, $body, $me);
                return;
            }
        }

        // /:type/:id  (update/delete a single trip-scoped or gear-catalog record)
        if (count($segments) === 2 && in_array($segments[0], self::TRIP_SCOPED_TYPES, true)) {
            [$type, $id] = $segments;
            if ($method === 'PATCH') {
                $this->updateOwned($type, $id, $body, $me);
                return;
            }
            if ($method === 'DELETE') {
                $this->deleteOwned($type, $id, $me);
                return;
            }
        }

        $this->respond(404, ['error' => 'Not found']);
    }

    // ── Trips ───────────────────────────────────────────────

    private function listTrips(string $me): void
    {
        $trips = [];
        foreach ($this->directory('trips')->getCollection() as $key => $trip) {
            $data = $trip->jsonSerialize();
            $members = array_column($data['members'] ?? [], 'username');
            if (($data['owner'] ?? null) === $me || in_array($me, $members, true)) {
                unset($data['storage_key']);
                $data['id'] = $key;
                $trips[] = $data;
            }
        }
        $this->respond(200, $trips);
    }

    private function createTrip(array $body, string $me): void
    {
        $key = $this->slug($body['title'] ?? 'trip');
        $data = [
            'title' => $body['title'] ?? 'Untitled Trip',
            'destination' => $body['destination'] ?? '',
            'start_date' => $body['start_date'] ?? null,
            'end_date' => $body['end_date'] ?? null,
            'owner' => $me,
            'members' => $body['members'] ?? [['username' => $me, 'role' => 'owner']],
            'storage_key' => $key,
        ];
        $object = $this->directory('trips')->createObject($data, $key, false);
        $object->save();
        $out = $object->jsonSerialize();
        unset($out['storage_key']);
        $out['id'] = $object->getStorageKey();
        $this->respond(201, $out);
    }

    // ── Trip-scoped collections (events, locations, shots, todos, gear-selections) ──

    private function isMember(string $tripId, string $me): bool
    {
        $trip = $this->directory('trips')->getObject($tripId);
        if (!$trip) {
            return false;
        }
        $data = $trip->jsonSerialize();
        if (($data['owner'] ?? null) === $me) {
            return true;
        }
        $members = array_column($data['members'] ?? [], 'username');
        return in_array($me, $members, true);
    }

    private function listTripScoped(string $type, string $tripId, string $me): void
    {
        if (!$this->isMember($tripId, $me)) {
            $this->respond(403, ['error' => 'Not a member of this trip']);
            return;
        }

        $items = [];
        foreach ($this->directory($type)->getCollection() as $key => $item) {
            $data = $item->jsonSerialize();
            if (($data['trip'] ?? null) !== $tripId) {
                continue;
            }
            $mine = ($data['owner'] ?? null) === $me;
            $shared = ($data['visibility'] ?? 'private') === 'shared';
            if ($mine || $shared) {
                unset($data['storage_key']);
                $data['id'] = $key;
                $items[] = $data;
            }
        }
        $this->respond(200, $items);
    }

    private function createTripScoped(string $type, string $tripId, array $body, string $me): void
    {
        if (!$this->isMember($tripId, $me)) {
            $this->respond(403, ['error' => 'Not a member of this trip']);
            return;
        }

        unset($body['id'], $body['owner'], $body['trip']);
        $key = $this->uniqueKey();
        $data = array_merge($body, [
            'trip' => $tripId,
            'owner' => $me,
            'visibility' => ($body['visibility'] ?? null) === 'shared' ? 'shared' : 'private',
            'storage_key' => $key,
        ]);
        $object = $this->directory($type)->createObject($data, $key, false);
        $object->save();
        $out = $object->jsonSerialize();
        unset($out['storage_key']);
        $out['id'] = $object->getStorageKey();
        $this->respond(201, $out);
    }

    private function updateOwned(string $type, string $id, array $body, string $me): void
    {
        $object = $this->directory($type)->getObject($id);
        if (!$object) {
            $this->respond(404, ['error' => 'Not found']);
            return;
        }
        $data = $object->jsonSerialize();
        if (($data['owner'] ?? null) !== $me) {
            $this->respond(403, ['error' => 'You do not own this item']);
            return;
        }
        unset($body['id'], $body['owner'], $body['trip'], $body['storage_key']);
        $object->update($this->normalizeBooleans($body));
        $object->save();
        $out = $object->jsonSerialize();
        unset($out['storage_key']);
        $out['id'] = $object->getStorageKey();
        $this->respond(200, $out);
    }

    private function deleteOwned(string $type, string $id, string $me): void
    {
        $object = $this->directory($type)->getObject($id);
        if (!$object) {
            $this->respond(404, ['error' => 'Not found']);
            return;
        }
        $data = $object->jsonSerialize();
        if (($data['owner'] ?? null) !== $me) {
            $this->respond(403, ['error' => 'You do not own this item']);
            return;
        }
        $object->delete();
        $this->respond(204, null);
    }

    // ── Personal gear catalog (no trip scoping) ─────────────

    private function handlePersonalCollection(string $type, string $method, array $segments, ?array $body, string $me): void
    {
        if (count($segments) === 1) {
            if ($method === 'GET') {
                $items = [];
                foreach ($this->directory($type)->getCollection() as $key => $item) {
                    $data = $item->jsonSerialize();
                    if (($data['owner'] ?? null) === $me) {
                        unset($data['storage_key']);
                        $data['id'] = $key;
                        $items[] = $data;
                    }
                }
                $this->respond(200, $items);
                return;
            }
            if ($method === 'POST') {
                unset($body['id'], $body['owner']);
                $key = $this->uniqueKey();
                $data = array_merge($body, ['owner' => $me, 'storage_key' => $key]);
                $object = $this->directory($type)->createObject($data, $key, false);
                $object->save();
                $out = $object->jsonSerialize();
                unset($out['storage_key']);
                $out['id'] = $object->getStorageKey();
                $this->respond(201, $out);
                return;
            }
        }

        if (count($segments) === 2) {
            [, $id] = $segments;
            if ($method === 'PATCH') {
                $this->updateOwned($type, $id, $body, $me);
                return;
            }
            if ($method === 'DELETE') {
                $this->deleteOwned($type, $id, $me);
                return;
            }
        }

        $this->respond(404, ['error' => 'Not found']);
    }

    // ── Helpers ──────────────────────────────────────────────

    private function directory(string $type)
    {
        return $this->grav['flex_objects']->getDirectory($type);
    }

    private function slug(string $title): string
    {
        $slug = strtolower(trim(preg_replace('/[^a-z0-9]+/i', '-', $title), '-'));
        return ($slug ?: 'trip') . '-' . substr(md5(uniqid('', true)), 0, 6);
    }

    private function uniqueKey(): string
    {
        return substr(md5(uniqid('', true)), 0, 12);
    }

    /**
     * Grav's `toggle` blueprint fields validate/filter against 1|0, not JSON
     * booleans — without this, PATCH-ing a bool field silently blanks it out
     * (the blueprint filter that FlexObject::update() always runs treats
     * `true`/`false` as unrecognized values).
     */
    private function normalizeBooleans(array $data): array
    {
        foreach ($data as $key => $value) {
            if (is_bool($value)) {
                $data[$key] = $value ? 1 : 0;
            }
        }
        return $data;
    }

    private function respond(int $status, $data): void
    {
        http_response_code($status);
        if ($data !== null) {
            echo json_encode($data);
        }
    }
}
