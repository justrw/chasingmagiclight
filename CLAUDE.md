# Chasing Magic Light

Two things live behind one domain:

| URL | What | Lives in |
| --- | --- | --- |
| `/` | **Grav CMS** — the public photography travel blog. Standard Grav frontend: pages, posts, galleries. | `grav/` |
| `/app` | **Trip Designer** — a multi-user app for planning photography trips (itineraries, calendars, gear lists, shot locations). | `app/` |

"Magic light" = golden hour. The blog is image-led; treat photography as the
primary content and chrome as secondary.

## Layout

```
/var/www/cml/
├── grav/                  # Grav 2.0.24 — the main site (nginx docroot)
│   ├── user/pages/        # site content (markdown)
│   ├── user/themes/       # quark2 is the active theme
│   ├── user/plugins/      # admin2, login, form, flex-objects, api, email, ...
│   └── bin/               # CLI — see "Running Grav's CLI" below
└── app/                   # Trip Designer (React + Vite)
    ├── src/               # source
    ├── dist/              # BUILD OUTPUT — this is what nginx serves at /app
    └── css|js|images|images_backup|inspiration/
                           # legacy pre-Grav static site; NOT served, kept for reference
```

nginx: `/etc/nginx/sites-available/cml` plus `/etc/nginx/snippets/cml-grav.conf`
(the shared site body, included by every server block so hostnames can't drift).

## Grav conventions

- Content is markdown in `grav/user/pages/`, numerically prefixed for ordering
  (`01.home/`, `02.typography/`). Page file name sets the template (`default.md`
  → `default.html.twig`).
- Prefer Grav's own mechanisms over hand-rolled HTML: page media, image
  derivatives (`|cropZoom`, `|quality`), collections, and Twig templates.
- Customise by **inheriting** the theme, not editing `quark2` in place — a GPM
  update will overwrite it.
- Images: descriptive filenames (`iceland-aurora.jpg`, `patagonia-hero.jpg`).
  Let Grav generate responsive derivatives rather than committing many sizes.
- Palette: warm golden tones, evoking golden-hour light.
- Never edit `grav/system/` or `grav/vendor/` — both are replaced on update.

## Running Grav's CLI

Run it however is convenient; it always re-executes itself as `www-data`:

```sh
php bin/grav cache          # from grav/
grav cache                  # from anywhere
grav-gpm install some-plugin
grav-plugin login new-user  # create an admin/user account
grav-composer install
```

**Do not** prefix these with `sudo -u www-data` — it's already handled.

- `grav/bin/runas-www-data.php` is a local addition, required by `bin/grav`,
  `bin/gpm` and `bin/plugin`. It re-execs as `www-data` and sets `umask 0002`.
- `/usr/local/bin/grav`, `grav-gpm`, `grav-plugin`, `grav-composer` do the same
  from outside the Grav tree, so they survive a core update overwriting `bin/`.
- **A Grav core update can drop the one-line `require` from `bin/`.** The
  wrappers keep working; re-add the require to restore the `php bin/grav` form.

Why this exists: php-fpm serves as `www-data`, so a CLI run as anyone else
half-rewrites `cache/` and `user/` and leaves the site in a worse state than
before.

## Permissions

The `grav/` tree is `www-data:ubuntu`, group-writable, with setgid on all
directories. `www-data` (owner) covers php-fpm and the CLI; `ubuntu` (group)
lets the deploy user edit files directly. `ubuntu` is deliberately **not** a
member of `www-data` — that would grant access to unrelated sites on this
php-fpm pool. Preserve this ownership when adding files: a root-owned file is
unwritable by both the admin panel and the CLI, so edits to it fail. Note that
`sudo` inside `grav/` reintroduces exactly that — check ownership afterwards.

## Building /app

nginx serves `app/dist/`, so **a source change is invisible until you rebuild**:

```sh
cd app && npm run build
```

`vite.config.js` must keep `base: '/app/'`. Without it, Vite emits root-absolute
asset URLs that collide with Grav's own `/assets/` path. Any new client-side
routing needs `/app/` as its basename, and an nginx SPA fallback — the current
`location ^~ /app/` block only serves real files (`try_files ... =404`).

The `^~` on that block is load-bearing: a plain prefix location loses to the
regex asset-caching rules, which would then look for `/app/assets/*` under the
Grav root.

## State of /app

Currently a **single-page prototype, not yet multi-user.** All data is
hardcoded as props in `src/App.jsx` and the components; there is no backend,
no auth, no persistence, and no router. Delivering the multi-user goal means
adding all four. Grav ships a `login` plugin and an `api` plugin, so Grav can
plausibly serve as the account and data backend rather than standing up a
second stack — worth weighing before choosing.

## Known issues

- **The domain isn't live.** `www.chasingmagiclight.com` and the apex resolve
  to `66.235.200.145`; this server is `207.5.207.28`. The www server block is
  configured but gets no traffic, and no TLS cert could be issued for it. The
  site is reachable meanwhile at `https://app.chasingmagiclight.com`. After the
  DNS cutover:
  `sudo certbot --nginx -d www.chasingmagiclight.com -d chasingmagiclight.com`
- **All `/app` images 404.** Components reference `/images/hero/switchbacks.jpg`
  and similar, but the files sit in `app/images/` and never enter the build —
  there is no `public/` directory. Fix by moving them to `app/public/images/`
  (Vite then rewrites them against `base`), not by hardcoding `/app/images/...`.
- `grav/` is untracked and large (~6.5k files). Decide whether to version it or
  ignore `grav/{cache,logs,tmp,backup,vendor}`. The move of the old site into
  `app/` is also still uncommitted.
