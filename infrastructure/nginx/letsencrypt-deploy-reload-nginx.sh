#!/bin/sh
# Let's Encrypt deploy hook: apply renewed certificates without downtime.
# Installed on the host at /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
set -eu
systemctl reload nginx
