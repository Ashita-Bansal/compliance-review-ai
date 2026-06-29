import asyncio
import logging

from redis.asyncio import Redis

from app.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def main() -> None:
    redis = Redis.from_url(settings.redis_url)
    await redis.ping()
    logger.info("Worker connected to Redis and is ready for queued jobs.")
    while True:
        await asyncio.sleep(30)


if __name__ == "__main__":
    asyncio.run(main())
