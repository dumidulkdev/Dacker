from datetime import datetime

import docker


def get_client():
    return docker.from_env()


def _calc_cpu_percent(stats: dict) -> float:
    cpu_stats = stats.get("cpu_stats", {})
    precpu_stats = stats.get("precpu_stats", {})
    cpu_usage = cpu_stats.get("cpu_usage", {})
    precpu_usage = precpu_stats.get("cpu_usage", {})

    cpu_delta = cpu_usage.get("total_usage", 0) - precpu_usage.get("total_usage", 0)
    system_delta = cpu_stats.get("system_cpu_usage", 0) - precpu_stats.get("system_cpu_usage", 0)
    percpu = cpu_usage.get("percpu_usage") or []
    if system_delta > 0 and cpu_delta > 0 and percpu:
        return (cpu_delta / system_delta) * len(percpu) * 100.0
    return 0.0


def _calc_mem_percent(stats: dict) -> float:
    mem_stats = stats.get("memory_stats", {})
    usage = mem_stats.get("usage", 0)
    limit = mem_stats.get("limit", 0)
    if limit == 0:
        return 0.0
    return (usage / limit) * 100.0


def _container_image_label(container) -> str:
    attrs = container.attrs or {}
    image_name = attrs.get("Config", {}).get("Image") or attrs.get("Image")
    if image_name:
        return image_name
    try:
        return container.image.tags[0] if container.image.tags else container.image.short_id
    except docker.errors.ImageNotFound:
        return "unknown"


def list_containers(include_stats: bool = True):
    client = get_client()
    containers = client.containers.list(all=True)
    results = []
    for container in containers:
        stats = None
        if include_stats and container.status == "running":
            try:
                stats_raw = container.stats(stream=False)
                stats = {
                    "cpu_percent": round(_calc_cpu_percent(stats_raw), 2),
                    "mem_percent": round(_calc_mem_percent(stats_raw), 2),
                    "mem_usage": stats_raw.get("memory_stats", {}).get("usage", 0),
                    "mem_limit": stats_raw.get("memory_stats", {}).get("limit", 0),
                }
            except Exception:
                stats = None

        results.append(
            {
                "id": container.id,
                "name": container.name,
                "image": _container_image_label(container),
                "status": container.status,
                "state": container.attrs.get("State", {}),
                "created": container.attrs.get("Created"),
                "ports": container.attrs.get("NetworkSettings", {}).get("Ports", {}),
                "stats": stats,
            }
        )
    return results


def list_images():
    client = get_client()
    images = client.images.list()
    results = []
    for image in images:
        results.append(
            {
                "id": image.id,
                "short_id": image.short_id,
                "tags": image.tags,
                "size": image.attrs.get("Size", 0),
                "created": image.attrs.get("Created"),
                "labels": image.attrs.get("Config", {}).get("Labels") or {},
            }
        )
    return results


def get_image_details(image_id: str):
    client = get_client()
    image = client.images.get(image_id)
    return image.attrs


def get_container_details(container_id: str):
    client = get_client()
    container = client.containers.get(container_id)
    return container.attrs


def get_container_logs(container_id: str, tail: int = 200):
    client = get_client()
    container = client.containers.get(container_id)
    return container.logs(tail=tail).decode("utf-8", errors="ignore")


def overview():
    containers = list_containers(include_stats=False)
    images = list_images()
    running = sum(1 for c in containers if c["status"] == "running")
    stopped = sum(1 for c in containers if c["status"] != "running")
    return {
        "containers": len(containers),
        "images": len(images),
        "running": running,
        "stopped": stopped,
        "timestamp": datetime.utcnow().isoformat() + "Z",
    }


def container_action(container_id: str, action: str):
    client = get_client()
    container = client.containers.get(container_id)
    if action == "start":
        container.start()
    elif action == "stop":
        container.stop()
    elif action == "restart":
        container.restart()
    else:
        raise ValueError("Unknown action")
    return True


def container_remove(container_id: str):
    client = get_client()
    container = client.containers.get(container_id)
    container.remove(force=True)
    return True


def container_update(container_id: str):
    client = get_client()
    container = client.containers.get(container_id)
    tags = container.image.tags
    if not tags:
        raise ValueError("Container image has no tag")
    client.images.pull(tags[0])
    container.restart()
    return True


def image_remove(image_id: str):
    client = get_client()
    client.images.remove(image=image_id, force=True)
    return True


def image_update(image_id: str):
    client = get_client()
    image = client.images.get(image_id)
    tags = image.tags
    if not tags:
        raise ValueError("Image has no tag")
    client.images.pull(tags[0])
    return True
