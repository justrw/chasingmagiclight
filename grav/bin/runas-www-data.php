<?php

/**
 * LOCAL CUSTOMISATION — not part of Grav.
 *
 * Re-executes Grav's CLI entry points as www-data.
 *
 * php-fpm serves this site as www-data, so cache/, logs/ and user/ steadily
 * fill with www-data-owned files. Running bin/grav as any other user then
 * fails to rewrite them ("Unable to delete file ..."), and a half-cleared
 * cache is worse than none. Rather than relying on everyone remembering
 * `sudo -u www-data php bin/grav ...`, each entry point in bin/ requires this
 * file and transparently re-executes itself as the right user.
 *
 * A Grav core update can overwrite bin/, which would drop the one-line
 * require from bin/grav, bin/gpm and bin/plugin. The /usr/local/bin/grav,
 * grav-gpm and grav-plugin wrappers do the same job from outside the Grav
 * tree, so they keep working if that happens; re-add the require to restore
 * the plain `php bin/grav ...` form.
 */

(static function (): void {
    $user = 'www-data';

    if (PHP_SAPI !== 'cli') {
        return;
    }

    // Without posix we cannot tell who we are; changing nothing is safer than
    // guessing and re-exec'ing in a loop.
    if (!function_exists('posix_geteuid') || !function_exists('posix_getpwnam')) {
        return;
    }

    $target = posix_getpwnam($user);
    if ($target === false) {
        return; // no such account on this host
    }

    if (posix_geteuid() === $target['uid']) {
        // Already correct. Keep whatever we create group-writable: the tree is
        // group-owned by the deploy user, who must stay able to edit it.
        umask(0002);
        return;
    }

    $sudo = '/usr/bin/sudo';
    if (!is_executable($sudo)) {
        $me = posix_getpwuid(posix_geteuid())['name'] ?? ('uid ' . posix_geteuid());
        fwrite(STDERR, sprintf(
            "runas-www-data: cannot find %s, refusing to run Grav's CLI as \"%s\".\n"
            . "Re-run as: sudo -u %s php %s ...\n",
            $sudo,
            $me,
            $user,
            $_SERVER['SCRIPT_NAME'] ?? 'bin/grav'
        ));
        exit(1);
    }

    global $argv;
    $script = $_SERVER['SCRIPT_FILENAME'] ?? ($argv[0] ?? '');
    $script = realpath($script) ?: $script;

    // Deliberately no `sudo -n`: an operator without NOPASSWD should get a
    // password prompt rather than an opaque failure.
    $args = array_merge(['-u', $user, PHP_BINARY, $script], array_slice($argv, 1));

    // pcntl_exec replaces this process, so the tty, stdin and exit status all
    // pass through unchanged - which interactive commands depend on.
    if (function_exists('pcntl_exec')) {
        pcntl_exec($sudo, $args);
        // reached only if exec() itself failed
    }

    $exit = 1;
    passthru(implode(' ', array_map('escapeshellarg', array_merge([$sudo], $args))), $exit);
    exit($exit);
})();
