# Staging Infrastructure Report

Here is the requested information about the staging infrastructure configuration.

## 1. Staging Compose File

The staging environment uses `docker-compose.staging.yml`. Here are the relevant backend and Nginx configurations from that file:

```yaml
  # Staging Backend Service (Django) - HTTP API
  backend:
    build:
      context: .
      dockerfile: Dockerfile
    image: soulsupport_backend:staging
    container_name: staging-backend
    command: gunicorn core.wsgi:application --bind 0.0.0.0:8000 --workers 3 --threads 2
    # ... env, volumes, networks omitted for brevity
    
  # Staging Backend Service (Django) - WebSockets
  backend-ws:
    build:
      context: .
      dockerfile: Dockerfile
    image: soulsupport_backend:staging
    container_name: staging-backend-ws
    command: daphne -b 0.0.0.0 -p 8000 core.asgi:application
    # ... env, volumes, networks omitted for brevity

  # Staging Nginx Gateway
  nginx:
    image: nginx:stable-alpine
    container_name: staging-nginx
    ports:
      - "8081:80"
    volumes:
      - ./staging.conf:/etc/nginx/conf.d/default.conf:ro
    # ...
```

## 2. Backend Service Details

* **Service Name:** `backend` (Container name: `staging-backend`)
* **Startup Command:** `gunicorn core.wsgi:application --bind 0.0.0.0:8000 --workers 3 --threads 2`
* **Exposed Internal Port:** `8000` (Listening inside the container network)

## 3. WebSocket Service Configuration

WebSockets are handled by a **dedicated ASGI service**, separate from the main Gunicorn backend.
* **Service Name:** `backend-ws` (Container name: `staging-backend-ws`)
* **Startup Command:** `daphne -b 0.0.0.0 -p 8000 core.asgi:application`
* **Exposed Internal Port:** `8000`

## 4. Nginx Upstream Configuration (`staging.conf`)

The Nginx configuration (`staging.conf`) defines separate upstreams for HTTP and WebSocket traffic:

```nginx
# Upstreams (Docker internal names)
upstream staging_backend {
    server backend:8000;
}

upstream staging_backend_ws {
    server backend-ws:8000;
}

# ...

server {
    # ...
    
    # 5. Backend API
    location /api/ {
        proxy_pass http://staging_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 8. WebSockets
    location /ws/ {
        proxy_pass http://staging_backend_ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

## 5. Deployment Flow

1. **Client Request:** Traffic arrives via Cloudflare to the Nginx gateway (exposed on host port 8081, internal port 80).
2. **Nginx Routing:**
   * Requests starting with `/api/` are routed to the `staging_backend` upstream.
   * Requests starting with `/ws/` are routed to the `staging_backend_ws` upstream (with connection upgrade headers).
3. **Services:**
   * **HTTP API (Nginx → `backend`):** Traffic hits `staging-backend` running **Gunicorn (WSGI)** on internal port 8000.
   * **WebSockets (Nginx → `backend-ws`):** Traffic hits `staging-backend-ws` running **Daphne (ASGI)** on internal port 8000.

## 6. Docker Container Status

Output of `docker ps` showing running services:

```text
CONTAINER ID   IMAGE                                     COMMAND                  STATUS                  PORTS                                         NAMES
ee96b2228b9c   soulsupport_backend:staging               "/bin/sh /app/script…"   Up 10 minutes                                                         staging-backend-ws
ebf1cafa4699   soulsupport_backend:staging               "/bin/sh /app/script…"   Up 10 minutes                                                         staging-backend
00cac8c68297   soulsupport_backend:staging               "/bin/sh /app/script…"   Up 10 minutes                                                         staging-celery-worker-emails
7db314896b35   soulsupport_backend:staging               "/bin/sh /app/script…"   Up 10 minutes                                                         staging-celery-worker-billing
96538a5661c3   soulsupport_backend:staging               "/bin/sh /app/script…"   Up 10 minutes                                                         staging-celery-worker-default
73aa900d8469   soulsupport_backend:staging               "/bin/sh /app/script…"   Up 10 minutes                                                         staging-celery-worker-realtime
8335af8343cc   soulsupport_backend:staging               "/bin/sh /app/script…"   Up 10 minutes                                                         staging-celery-beat
cf96527c4c56   soulsupport_frontend_user:staging         "/docker-entrypoint.…"   Up 24 hours             80/tcp                                        staging-frontend-user
82393a18ac13   soulsupport_frontend_counsellor:staging   "/docker-entrypoint.…"   Up 24 hours             80/tcp                                        staging-frontend-counsellor
7f4fc45fa928   soulsupport_frontend_admin:staging        "/docker-entrypoint.…"   Up 24 hours             80/tcp                                        staging-frontend-admin
a11cb2b23250   soulsupport_frontend_doctor:staging       "/docker-entrypoint.…"   Up 24 hours             80/tcp                                        staging-frontend-doctor
635bd23a9ce2   cloudflare/cloudflared:2024.12.2          "cloudflared --no-au…"   Up 25 hours                                                           soulsupport-20-cloudflared-1
51807e600526   nginx:stable-alpine                       "/docker-entrypoint.…"   Up 9 minutes            0.0.0.0:8081->80/tcp, [::]:8081->80/tcp       staging-nginx
aa5ec696f461   postgres:15-alpine                        "docker-entrypoint.s…"   Up 25 hours (healthy)   0.0.0.0:5433->5432/tcp, [::]:5433->5432/tcp   staging-db
85b8f4f4c381   redis:6-alpine                            "docker-entrypoint.s…"   Up 25 hours             6379/tcp                                      staging-redis
```

## 7. Port 8000 Confirmations

There are **two separate services** listening on port 8000, each inside their own isolated container environments:

1. **Gunicorn (WSGI)** is listening on port 8000 inside the `staging-backend` container.
2. **Daphne (ASGI)** is listening on port 8000 inside the `staging-backend-ws` container.

Because they are in separate containers, there are no port conflicts. Nginx correctly distinguishes the traffic based on the URL path (`/api/` vs `/ws/`) and routes it to the respective container's port 8000.
