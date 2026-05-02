from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from src.routers import predict, gnn, replay


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("\n┌─────────────────────────────────────────────────┐")
    print("│       FRAUD DETECTION — AI Service Running       │")
    print("├─────────────────────────────────────────────────┤")
    print("│  AI Service       →  http://localhost:8000       │")
    print("│  Swagger Docs     →  http://localhost:8000/docs  │")
    print("│  Health Check     →  http://localhost:8000/health│")
    print("├─────────────────────────────────────────────────┤")
    print("│  POST /predict    →  XGBoost inference + SHAP    │")
    print("│  POST /gnn        →  GAT inference + attention   │")
    print("│  POST /replay     →  Transaction replay          │")
    print("└─────────────────────────────────────────────────┘\n")
    yield


app = FastAPI(
    title="Fraud Detection AI Service",
    description="XGBoost + GAT hybrid inference for real-time fraud detection",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(predict.router, prefix="/predict", tags=["ML Prediction"])
app.include_router(gnn.router, prefix="/gnn", tags=["GNN Inference"])
app.include_router(replay.router, prefix="/replay", tags=["Replay Simulator"])


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "fraud-detection-ai"}
