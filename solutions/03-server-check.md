# Challenge 3 - Server Check (Injection, hard)

**Goal:** make the admin network tool run another command than `ping`.
**Flag:** `CMCTF{p1p3s_4nd_1fs_b34t_bl4ckl1sts}` (file `/tmp/flag_s3rv3r.txt` in the `admin-tools` container).

## Vulnerability

The admin page sends `host` to `tools/ping.js`, which runs:

```js
exec(`ping -c 1 ${host}`)
```

`exec` starts `/bin/sh`, so shell syntax in `host` is executed. The only protection is a
blacklist that rejects input containing `;`, `&`, a space, `cat` or `flag`.

The page `/admin/tools` is for administrators only, so challenge 1 (`admin' --`) is needed
first. It is linked in the menu for admins and listed in `robots.txt`.

## Exploitation

1. Log in as admin (challenge 1) and open `/admin/tools`.
2. `127.0.0.1;id` is refused: `Forbidden input detected: ";"`.
3. A pipe is not on the list: `127.0.0.1|id` prints `uid=1001(tools) ...`. The output of the
   second command is shown in the result box.
4. Spaces are refused, but the shell variable `$IFS` expands to whitespace:
   `127.0.0.1|ls$IFS/tmp` lists `flag_s3rv3r.txt`.
5. `cat` and `flag` are refused. Use another reader and a glob:
   ```
   127.0.0.1|head$IFS/tmp/fl*
   ```
   The flag is printed.

Other working bypasses: a newline (`%0a`), `$(...)` or backticks instead of `|`, `${IFS}`,
`c''at`, `c\at`, `/tmp/f?ag*`, `tac`, `more`, `sed$IFS-n$IFS'p'$IFS/tmp/fl*`.

Solve script: `node solutions/03-server-check.js [base_url]` (the server must run on Linux, e.g.
with Docker: on Windows `exec` uses `cmd.exe` and `$IFS` does not exist).

## Fix

- Do not use a shell. `execFile('ping', ['-c', '1', host])` passes the input as one argument.
- Validate with an allow-list instead of a blacklist: accept only an IP address or a hostname
  (`net.isIP(host)` or `/^[a-z0-9.-]{1,253}$/i`).
- Defence in depth (already in `docker-compose.yml`): non-root user, read-only filesystem,
  no capabilities, `no-new-privileges`, and a network with no route to the outside, so a
  shell in the container cannot reach anything else. The command also runs in a container of its
  own, without the code, the database or the other flags of the shop.
