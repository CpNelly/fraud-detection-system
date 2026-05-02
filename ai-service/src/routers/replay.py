from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class ReplayConfig(BaseModel):
    speed_multiplier: float = 1.0
    max_records: Optional[int] = None
    dataset_path: Optional[str] = None


@router.post("/start")
async def start_replay(config: ReplayConfig):
    # Replay simulator implemented in Phase 8
    return {"status": "not_implemented", "message": "Replay simulator arrives in Phase 8"}


@router.post("/stop")
async def stop_replay():
    return {"status": "stopped"}


@router.get("/status")
async def replay_status():
    return {"running": False, "records_processed": 0, "fraud_detected": 0}
