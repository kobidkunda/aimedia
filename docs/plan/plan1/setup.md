# Yes — Docker Compose is the better way

Do **not** install PostgreSQL, Redis, MinIO, and Mailpit directly into one container.

Use:

> **One Linux VM + Docker Engine + Docker Compose + one container per infrastructure service**

Docker Compose manages services, networks, health checks, restart policies, and persistent storage from a single YAML file. ([Docker Documentation][1])

## Recommended structure

| Type              | Service             | Container        |
| ----------------- | ------------------- | ---------------- |
| Database          | PostgreSQL          | `iss-postgres`   |
| Queue/cache       | Redis               | `iss-redis`      |
| Object storage    | MinIO               | `iss-minio`      |
| Development email | Mailpit             | `iss-mailpit`    |
| Database UI       | Adminer             | `iss-adminer`    |
| Application       | Next.js and workers | **Not included** |

## Recommended architecture

```text
Mac / Claude / Next.js application
             │
             │ VM-IP
             ▼
Ubuntu Development VM
│
├── Docker Engine
├── Docker Compose
│
├── iss-postgres    :5432
├── iss-redis       :6379
├── iss-minio       :9000
├── iss-minio-ui    :9001
├── iss-mailpit     :1025 / :8025
└── iss-adminer     :8080
```

---

# Important storage decision

Do not place live PostgreSQL database files directly on an external drive formatted as exFAT.

The best arrangement is:

```text
External SSD
└── Ubuntu VM virtual disk
    └── Linux ext4 filesystem
        └── Docker named volumes
            ├── PostgreSQL data
            ├── Redis data
            ├── MinIO data
            └── Mailpit data
```

Docker volumes persist independently from containers and are the recommended storage mechanism for container-managed data. ([Docker Documentation][2])

This gives you:

* Correct Linux permissions
* Better database reliability
* Better disk performance
* Easy container replacement
* Easy backups
* No PostgreSQL filesystem incompatibility
* No accidental data deletion when containers are recreated

## Recommended location

Store the **VM disk itself** under:

```text
/Volumes/Extreme SSD/application/iss/vm/
```

Inside the VM, use Docker named volumes rather than mounting each database directory from macOS.

---

# Recommended project directory

```text
/Volumes/Extreme SSD/application/iss/
├── vm/
│   └── iss-development.qcow2
│
├── infrastructure/
│   ├── compose.yaml
│   ├── .env
│   ├── .env.example
│   ├── backups/
│   ├── config/
│   │   ├── postgres/
│   │   ├── redis/
│   │   └── minio/
│   └── scripts/
│       ├── start.sh
│       ├── stop.sh
│       ├── status.sh
│       ├── logs.sh
│       ├── backup.sh
│       └── restore.sh
│
└── application/
    └── Your Next.js source code
```

---

# Docker Compose configuration

Create:

```text
/Volumes/Extreme SSD/application/iss/infrastructure/compose.yaml
```

```yaml
name: iss-infrastructure

services:
  postgres:
    image: postgres:17-alpine
    container_name: iss-postgres
    restart: unless-stopped

    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}

    ports:
      - "${BIND_IP:-0.0.0.0}:5432:5432"

    volumes:
      - postgres_data:/var/lib/postgresql/data

    healthcheck:
      test:
        [
          "CMD-SHELL",
          "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}",
        ]
      interval: 10s
      timeout: 5s
      retries: 10

    networks:
      - iss-network

  redis:
    image: redis:7-alpine
    container_name: iss-redis
    restart: unless-stopped

    command:
      - redis-server
      - --appendonly
      - "yes"
      - --requirepass
      - ${REDIS_PASSWORD}
      - --maxmemory
      - 1gb
      - --maxmemory-policy
      - noeviction

    ports:
      - "${BIND_IP:-0.0.0.0}:6379:6379"

    volumes:
      - redis_data:/data

    healthcheck:
      test:
        [
          "CMD",
          "redis-cli",
          "-a",
          "${REDIS_PASSWORD}",
          "ping",
        ]
      interval: 10s
      timeout: 5s
      retries: 10

    networks:
      - iss-network

  minio:
    image: minio/minio:latest
    container_name: iss-minio
    restart: unless-stopped

    command: server /data --console-address ":9001"

    environment:
      MINIO_ROOT_USER: ${MINIO_ROOT_USER}
      MINIO_ROOT_PASSWORD: ${MINIO_ROOT_PASSWORD}

    ports:
      - "${BIND_IP:-0.0.0.0}:9000:9000"
      - "${BIND_IP:-0.0.0.0}:9001:9001"

    volumes:
      - minio_data:/data

    healthcheck:
      test:
        [
          "CMD",
          "curl",
          "-f",
          "http://localhost:9000/minio/health/live",
        ]
      interval: 10s
      timeout: 5s
      retries: 10

    networks:
      - iss-network

  minio-init:
    image: minio/mc:latest
    container_name: iss-minio-init

    depends_on:
      minio:
        condition: service_healthy

    environment:
      MINIO_ROOT_USER: ${MINIO_ROOT_USER}
      MINIO_ROOT_PASSWORD: ${MINIO_ROOT_PASSWORD}

    entrypoint: >
      /bin/sh -c "
      mc alias set iss http://minio:9000
      $${MINIO_ROOT_USER}
      $${MINIO_ROOT_PASSWORD};

      mc mb --ignore-existing iss/iss-uploads;
      mc mb --ignore-existing iss/iss-generated;
      mc mb --ignore-existing iss/iss-thumbnails;
      mc mb --ignore-existing iss/iss-invoices;
      mc mb --ignore-existing iss/iss-temporary;

      exit 0;
      "

    networks:
      - iss-network

  mailpit:
    image: axllent/mailpit:latest
    container_name: iss-mailpit
    restart: unless-stopped

    ports:
      - "${BIND_IP:-0.0.0.0}:1025:1025"
      - "${BIND_IP:-0.0.0.0}:8025:8025"

    volumes:
      - mailpit_data:/data

    environment:
      MP_DATABASE: /data/mailpit.db
      MP_SMTP_AUTH_ACCEPT_ANY: "1"
      MP_SMTP_AUTH_ALLOW_INSECURE: "1"

    networks:
      - iss-network

  adminer:
    image: adminer:latest
    container_name: iss-adminer
    restart: unless-stopped

    ports:
      - "${BIND_IP:-0.0.0.0}:8080:8080"

    environment:
      ADMINER_DEFAULT_SERVER: postgres

    depends_on:
      postgres:
        condition: service_healthy

    networks:
      - iss-network

networks:
  iss-network:
    name: iss-network
    driver: bridge

volumes:
  postgres_data:
    name: iss-postgres-data

  redis_data:
    name: iss-redis-data

  minio_data:
    name: iss-minio-data

  mailpit_data:
    name: iss-mailpit-data
```

Compose supports health checks and dependency conditions, preventing dependent services from starting before their requirements are healthy. ([Docker Documentation][3])

---

# Environment configuration

Create:

```text
/Volumes/Extreme SSD/application/iss/infrastructure/.env
```

```env
BIND_IP=0.0.0.0

POSTGRES_DB=iss
POSTGRES_USER=iss_app
POSTGRES_PASSWORD=REPLACE_WITH_STRONG_PASSWORD

REDIS_PASSWORD=REPLACE_WITH_STRONG_PASSWORD

MINIO_ROOT_USER=iss_admin
MINIO_ROOT_PASSWORD=REPLACE_WITH_STRONG_PASSWORD
```

Add `.env` to `.gitignore`.

---

# Management commands

Run inside the Linux VM:

```bash
cd /path/to/infrastructure
```

## Start everything

```bash
docker compose up -d
```

## Check status

```bash
docker compose ps
```

## Follow logs

```bash
docker compose logs -f
```

## View one service

```bash
docker compose logs -f postgres
```

## Restart one service

```bash
docker compose restart redis
```

## Stop services without deleting them

```bash
docker compose stop
```

## Start stopped services

```bash
docker compose start
```

## Stop and remove containers

```bash
docker compose down
```

Do **not** use this during normal development:

```bash
docker compose down --volumes
```

That command removes the database and storage volumes.

Compose provides one-command lifecycle management for the complete service stack. ([Docker Documentation][4])

---

# Access from the Mac

Assuming the Linux VM address is:

```text
192.168.1.50
```

Use:

| Service       | URL/connection             |
| ------------- | -------------------------- |
| PostgreSQL    | `192.168.1.50:5432`        |
| Redis         | `192.168.1.50:6379`        |
| MinIO API     | `http://192.168.1.50:9000` |
| MinIO Console | `http://192.168.1.50:9001` |
| Mailpit       | `http://192.168.1.50:8025` |
| Adminer       | `http://192.168.1.50:8080` |

Application environment:

```env
DATABASE_URL=postgresql://iss_app:PASSWORD@192.168.1.50:5432/iss

REDIS_URL=redis://:PASSWORD@192.168.1.50:6379

S3_ENDPOINT=http://192.168.1.50:9000
S3_ACCESS_KEY=iss_admin
S3_SECRET_KEY=PASSWORD
S3_FORCE_PATH_STYLE=true

SMTP_HOST=192.168.1.50
SMTP_PORT=1025
SMTP_SECURE=false
```

---

# Apple `container` versus Docker Compose

| Option                                         | Recommendation                |
| ---------------------------------------------- | ----------------------------- |
| Apple `container` for individual containers    | Not ideal for this stack      |
| Community Compose plugin for Apple `container` | Experimental                  |
| Docker Desktop directly on Mac                 | Good                          |
| OrbStack/Docker-compatible runtime             | Good                          |
| Ubuntu VM with Docker Engine + Compose         | **Best for your requirement** |
| Install every service directly into one VM     | Avoid                         |

Apple’s `container` uses OCI-compatible images, but official first-party Docker Compose parity remains incomplete and community compatibility work is ongoing. ([github.com][5])

# Final recommendation

Use:

```text
Ubuntu VM stored on Extreme SSD
        +
Docker Engine
        +
Docker Compose
        +
Separate PostgreSQL, Redis, MinIO and Mailpit containers
        +
Docker named volumes stored inside the VM’s Linux disk
```

Keep the Next.js application and application workers completely outside this infrastructure Compose stack.

[1]: https://docs.docker.com/compose/?utm_source=chatgpt.com "Docker Compose"
[2]: https://docs.docker.com/reference/compose-file/volumes/?utm_source=chatgpt.com "Define and manage volumes in Docker Compose"
[3]: https://docs.docker.com/compose/gettingstarted/?utm_source=chatgpt.com "Docker Compose Quickstart"
[4]: https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-docker-compose/?utm_source=chatgpt.com "What is Docker Compose?"
[5]: https://github.com/apple/container/discussions/320?utm_source=chatgpt.com "Creating Docker Compose for Container #320"
