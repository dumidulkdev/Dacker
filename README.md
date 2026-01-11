# Dacker

Single-image Docker monitoring dashboard built with FastAPI + React.

## Run

Build locally:

```bash
docker build -t dacker .
```

Run (needs Docker socket access):

```bash
docker run -p 7878:7878 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v dacker-data:/data \
  dacker
```

Open `http://localhost:7878`.

Default credentials:
- Username: `admin`
- Password: `admin`

On first login you must set a new password. The password is stored in SQLite at `/data/app.db`.

## Notes
- Container/image actions require access to the Docker daemon. For local use, bind mount `/var/run/docker.sock`.
- Change `SECRET_KEY` with an environment variable when deploying.
