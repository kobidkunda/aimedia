# Infrastructure Networking

## Default Binding

Each service has its own bind variable, defaulting to `127.0.0.1`, which keeps PostgreSQL, Redis, MinIO, Mailpit and Adminer on the local host only:

- `POSTGRES_BIND_IP`
- `REDIS_BIND_IP`
- `MINIO_BIND_IP`
- `MINIO_CONSOLE_BIND_IP`
- `MAILPIT_BIND_IP`
- `MAILPIT_UI_BIND_IP`
- `ADMINER_BIND_IP`

## LAN Opt-in

LAN access is allowed only on trusted development networks. Change only the specific `*_BIND_IP` variable needed in `.env` after firewall rules are in place. Prefer exposing only HTTP tools such as MinIO console or Mailpit through an SSH tunnel instead of binding database or Redis ports to the LAN.

For browser direct uploads from a LAN-hosted web application, set `MINIO_BIND_IP` to the host's LAN address and set `MINIO_PUBLIC_ENDPOINT` to that same reachable URL. Set `APP_BASE_URL` and `BETTER_AUTH_URL` to the browser-facing web URL, then regenerate `.env.application.local` with `./infrastructure/scripts/generate-app-env.sh`. The generator writes `S3_ENDPOINT` for server and worker object-store traffic and `S3_PUBLIC_ENDPOINT` for presigned browser URLs. `S3_PUBLIC_ENDPOINT` must never be `127.0.0.1` or `localhost` when the browser is on a different device. The MinIO initializer uses `APP_BASE_URL` as an allowed CORS origin for signed browser uploads.

## SSH and Host Access

Use SSH port forwarding for remote development hosts:

```sh
ssh -L 5432:127.0.0.1:5432 -L 6379:127.0.0.1:6379 -L 9000:127.0.0.1:9000 user@dev-vm
```

macOS and LAN clients should use the forwarded localhost ports. If a stable local name is needed, add a hosts-file entry such as:

```text
127.0.0.1 iss.local minio.iss.local mail.iss.local
```

## Firewall Rules

PostgreSQL and Redis must never be exposed publicly. On Linux hosts, deny inbound access by default and allow only explicit trusted CIDR ranges:

```sh
sudo ufw default deny incoming
sudo ufw allow OpenSSH
sudo ufw allow from <trusted-cidr> to any port 9000 proto tcp
sudo ufw allow from <trusted-cidr> to any port 9001 proto tcp
```

Do not open ports `5432` or `6379` to the internet.
