from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict, Any

router = APIRouter()


class GNNRequest(BaseModel):
    transaction_id: str
    sender_id: str
    receiver_id: str
    amount: float
    transaction_type: str


class GNNResponse(BaseModel):
    transaction_id: str
    sender_fraud_probability: float
    receiver_fraud_probability: float
    attention_weights: List[Dict[str, Any]]
    subgraph: Dict[str, Any]


@router.post("/", response_model=GNNResponse)
async def gnn_inference(request: GNNRequest):
    # GAT model loaded and inference implemented in Phase 5
    return GNNResponse(
        transaction_id=request.transaction_id,
        sender_fraud_probability=0.0,
        receiver_fraud_probability=0.0,
        attention_weights=[],
        subgraph={"nodes": [], "edges": []},
    )


@router.get("/model-stats")
async def model_stats():
    # Returns active GAT model metrics — implemented in Phase 5
    return {"status": "no_model_loaded", "message": "Model training happens in Phase 5"}
