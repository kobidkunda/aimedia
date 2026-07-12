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
