# Ordin Fork of ssh2

This is a maintained fork of [mscdex/ssh2](https://github.com/mscdex/ssh2) published as `@ordinlabs/ssh2`.

## Versioning

We use semver prerelease tags based on the upstream version:

```
<upstream-version>-ordin.<fork-revision>
```

For example: `1.17.0-ordin.1`, `1.17.0-ordin.2`, etc.

- The base version (`1.17.0`) tracks which upstream release we're based on.
- The `ordin.N` suffix increments with each fork release.
- When rebasing onto a new upstream version, reset the suffix: `1.18.0-ordin.1`.

## Publishing

1. Update the version in `package.json`:
   ```bash
   npm version 1.17.0-ordin.x --no-git-tag-version
   ```

2. Commit and tag:
   ```bash
   git add package.json package-lock.json
   git commit -m "chore: release 1.17.0-ordin.x"
   git tag v1.17.0-ordin.x
   git push origin v1.17.0-ordin.x
   ```

3. Publish to npm:
   ```bash
   npm publish --access public --tag ordin-master
   ```
   The `--tag ordin-master` is required for prerelease versions. This prevents the prerelease from becoming the `latest` tag on npm. Users install with:
   ```bash
   npm install @ordinlabs/ssh2@ordin-master
   ```

## Merging Upstream Changes

1. Add upstream remote if not already present:
   ```bash
   git remote add upstream https://github.com/mscdex/ssh2.git
   ```

2. Fetch and merge:
   ```bash
   git fetch upstream
   git merge upstream/master
   ```

3. Resolve any conflicts, update the base version in `package.json`, and publish a new fork release.

## Fork Changes

Changes in this fork beyond upstream:

- Server-side `conn.openssh_authAgent()` for agent forwarding (upstream PR mscdex/ssh2#1468)
- `end()` on the client and server takes a disconnect reason, message and language; reason codes exported as `utils.DISCONNECT_REASON` (upstream PR mscdex/ssh2#1541)
- RFC 8332: RSA signatures that name a different RSA signature algorithm than the request (e.g. libssh/TablePlus) verify (upstream PR mscdex/ssh2#1507)
- Client env requests: an empty `env` no longer hangs `exec()`/`shell()`, each variable gets its own reply, and a refused variable is not an error (regression in upstream 2.0.0)
- TypeScript type declarations
- Server `proxyProtocol` option: reads a PROXY protocol v1/v2 header (e.g. from an AWS NLB) and reports the real client address as `info.ip`, with the proxy's address as `info.proxyAddress`. Connections that error before the header is read are closed instead of crashing the process.

Landed upstream (no longer fork changes): SFTP `destroy()` sends `exit-status` and `EOF` before channel close (mscdex/ssh2#1492, in v2.0.0).
