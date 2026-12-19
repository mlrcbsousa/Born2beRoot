# debian server

Personal learning project: a hardened Debian virtual machine with strict sudo and password policy, UFW, SSH on a custom port, a monitoring broadcast script and a small web stack.

- Docs: https://mlrcbsousa.github.io/Born2beRoot/
- Demo (password policy checker and monitoring preview): https://mlrcbsousa.github.io/Born2beRoot/demo/

## Quick start

```sh
make help      # list targets
make test      # run monitoring.sh against stubbed wall/journalctl
make docs      # build the docs site
make e2e       # Playwright tests for docs and demo
```

## Contents

- [Install](docs/install.mdx): create the VM and install Debian
- [Configure](docs/configure.mdx): sudo, password policy, UFW, SSH
- [Monitoring](docs/monitoring.mdx): `monitoring.sh` and its cron job
- [Checks](docs/checks.mdx): how to verify the setup
- [Web stack](docs/web-stack.mdx): lighttpd, MariaDB, PHP
- [`sample.sudoers`](sample.sudoers)
