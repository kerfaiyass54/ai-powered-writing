import hashlib
import json

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response


class RedisResponseCacheMiddleware(BaseHTTPMiddleware):
    """Short-lived cache for successful JSON GET responses; writes invalidate this service's cache."""

    def __init__(self, app, ttl_seconds: int = 30):
        super().__init__(app)
        self.ttl_seconds = ttl_seconds
        self.prefix = "grammar-service:http-cache:"

    async def dispatch(self, request, call_next):
        redis = getattr(request.app.state, "redis_client", None)
        if redis is None:
            return await call_next(request)

        cache_key = None
        if request.method == "GET" and not request.url.path.startswith(
            ("/health", "/docs", "/openapi", "/redoc")
        ):
            auth = request.headers.get("authorization", "")
            identity = hashlib.sha256(auth.encode()).hexdigest() if auth else "anonymous"
            raw_key = f"{request.url.path}?{request.url.query}|{identity}"
            cache_key = self.prefix + hashlib.sha256(raw_key.encode()).hexdigest()
            try:
                cached = await redis.get(cache_key)
                if cached:
                    payload = json.loads(cached)
                    return Response(
                        content=payload["body"],
                        status_code=payload["status"],
                        headers=payload["headers"],
                        media_type="application/json",
                    )
            except Exception:
                cache_key = None

        response = await call_next(request)
        if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
            try:
                async for key in redis.scan_iter(match=self.prefix + "*"):
                    await redis.delete(key)
            except Exception:
                pass

        if cache_key and response.status_code == 200 and "application/json" in response.headers.get("content-type", ""):
            body = b"".join([chunk async for chunk in response.body_iterator])
            headers = {
                key: value for key, value in response.headers.items()
                if key.lower() not in {"content-length", "content-encoding", "transfer-encoding", "set-cookie"}
            }
            try:
                await redis.set(
                    cache_key,
                    json.dumps({"body": body.decode("utf-8"), "status": response.status_code, "headers": headers}),
                    ex=self.ttl_seconds,
                )
            except Exception:
                pass
            return Response(content=body, status_code=response.status_code, headers=headers)
        return response
