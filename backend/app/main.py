from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import docker_api
from .auth import create_access_token, get_current_user
from .db import init_db, update_password, verify_user
from .schemas import ChangePasswordRequest, LoginRequest, LoginResponse, MessageResponse

app = FastAPI()

static_dir = Path(__file__).resolve().parent / "static"
assets_dir = static_dir / "assets"


@app.on_event("startup")
def startup():
    init_db()


@app.get("/api/health", response_model=MessageResponse)
def health():
    return MessageResponse(message="ok")


@app.post("/api/login", response_model=LoginResponse)
def login(payload: LoginRequest):
    user = verify_user(payload.username, payload.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = create_access_token(user["username"])
    return LoginResponse(access_token=token, force_change=user["force_change"])


@app.post("/api/change-password", response_model=MessageResponse)
def change_password(
    payload: ChangePasswordRequest,
    user=Depends(get_current_user),
):
    if payload.new_password != payload.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")
    update_password(user["username"], payload.new_password)
    return MessageResponse(message="Password updated")


@app.get("/api/overview")
def overview(user=Depends(get_current_user)):
    return docker_api.overview()


@app.get("/api/containers")
def containers(user=Depends(get_current_user)):
    return docker_api.list_containers(include_stats=True)


@app.get("/api/containers/{container_id}")
def container_details(container_id: str, user=Depends(get_current_user)):
    return docker_api.get_container_details(container_id)


@app.get("/api/containers/{container_id}/logs")
def container_logs(container_id: str, tail: int = 200, user=Depends(get_current_user)):
    return {"logs": docker_api.get_container_logs(container_id, tail=tail)}


@app.post("/api/containers/{container_id}/{action}")
def container_action(container_id: str, action: str, user=Depends(get_current_user)):
    if action not in {"start", "stop", "restart"}:
        raise HTTPException(status_code=400, detail="Unsupported action")
    docker_api.container_action(container_id, action)
    return {"status": "ok"}


@app.post("/api/containers/{container_id}/update")
def container_update(container_id: str, user=Depends(get_current_user)):
    try:
        docker_api.container_update(container_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"status": "ok"}


@app.delete("/api/containers/{container_id}")
def container_remove(container_id: str, user=Depends(get_current_user)):
    docker_api.container_remove(container_id)
    return {"status": "ok"}


@app.get("/api/images")
def images(user=Depends(get_current_user)):
    return docker_api.list_images()


@app.get("/api/images/{image_id}")
def image_details(image_id: str, user=Depends(get_current_user)):
    return docker_api.get_image_details(image_id)


@app.post("/api/images/{image_id}/update")
def image_update(image_id: str, user=Depends(get_current_user)):
    try:
        docker_api.image_update(image_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"status": "ok"}


@app.delete("/api/images/{image_id}")
def image_remove(image_id: str, user=Depends(get_current_user)):
    docker_api.image_remove(image_id)
    return {"status": "ok"}


if assets_dir.exists():
    app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")


@app.get("/{full_path:path}")
def serve_spa(full_path: str):
    if full_path.startswith("api"):
        raise HTTPException(status_code=404, detail="Not found")
    if full_path in {"favicon.ico", "logo.png"}:
        asset_path = static_dir / full_path
        if asset_path.exists():
            return FileResponse(asset_path)
    if full_path:
        asset_path = static_dir / full_path
        if asset_path.exists() and asset_path.is_file():
            return FileResponse(asset_path)
    index_path = static_dir / "index.html"
    if index_path.exists():
        return FileResponse(index_path)
    raise HTTPException(status_code=404, detail="Frontend not built")
