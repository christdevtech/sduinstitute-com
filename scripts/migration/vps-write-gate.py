"""Freeze or reopen only the SDU Caddy virtual host on the source VPS."""

import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path


site = Path("/opt/reverse-proxy/sites/sduinstitute.com.caddy")
caddy = "/etc/caddy/Caddyfile"
host = b"\nsduinstitute.com {\n"
gate = b"""  # SDU Cloudflare migration write freeze
  @sduWriteFreeze not method GET HEAD OPTIONS
  @sduJobFreeze path /api/payload-jobs /api/payload-jobs/*
  respond @sduWriteFreeze "SDU writes are temporarily paused. Please try again shortly." 503
  respond @sduJobFreeze "SDU jobs are temporarily paused." 503

"""


def replace_site(contents):
    with tempfile.NamedTemporaryFile(dir=site.parent, delete=False) as config:
        staged = Path(config.name)
        config.write(contents)
    try:
        staged.chmod(site.stat().st_mode & 0o777)
        os.replace(staged, site)
    finally:
        staged.unlink(missing_ok=True)


def caddy_command(operation):
    subprocess.run(
        ["docker", "exec", "shared-proxy-caddy-1", "caddy", operation,
         "--config", caddy, "--adapter", "caddyfile"],
        check=True,
    )


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in {"freeze", "reopen"}:
        raise SystemExit("Use freeze or reopen and a cutover identifier.")
    operation, identifier = sys.argv[1:]
    if not re.fullmatch(r"[0-9]{8}T[0-9]{6}Z", identifier):
        raise SystemExit("Invalid cutover identifier.")

    directory = Path("/var/backups") / f"sdu-cloudflare-{identifier}"
    backup = directory / "sduinstitute-before.caddy"
    current = site.read_bytes()
    if operation == "freeze":
        if current.count(host) != 1 or gate in current:
            raise SystemExit("Unexpected SDU Caddy block or an existing freeze.")
        directory.mkdir(mode=0o700)
        with backup.open("xb") as output:
            output.write(current)
        target = current.replace(host, host + gate, 1)
    else:
        target = backup.read_bytes()
        if current != target.replace(host, host + gate, 1):
            raise SystemExit("The active SDU config differs from this cutover's frozen config.")

    replace_site(target)
    try:
        caddy_command("validate")
        caddy_command("reload")
    except subprocess.CalledProcessError:
        replace_site(current)
        caddy_command("reload")
        raise
    print(f"SDU VPS gate operation completed: {operation}, backup {backup}")


if __name__ == "__main__":
    main()
