import os
import json
import pickle
from typing import Dict, List, Any, Optional

import numpy as np
import xgboost as xgb
import shap
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from src.ml.features import FEATURES, build_features

router = APIRouter()

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "models")

# ── Singleton model / explainer ──────────────────────────────────────────────

_model: Optional[xgb.XGBClassifier] = None
_explainer: Optional[shap.TreeExplainer] = None
_metrics: Optional[dict] = None


def _load_artifacts():
    global _model, _explainer, _metrics

    model_path     = os.path.join(MODELS_DIR, "xgboost_model.json")
    explainer_path = os.path.join(MODELS_DIR, "shap_explainer.pkl")
    metrics_path   = os.path.join(MODELS_DIR, "metrics.json")

    if not os.path.exists(model_path):
        return False

    if _model is None:
        _model = xgb.XGBClassifier()
        _model.load_model(model_path)

    if _explainer is None and os.path.exists(explainer_path):
        with open(explainer_path, "rb") as f:
            _explainer = pickle.load(f)

    if _metrics is None and os.path.exists(metrics_path):
        with open(metrics_path) as f:
            _metrics = json.load(f)

    return True


# Try loading at import time (succeeds when model files are present)
_model_ready = _load_artifacts()


# ── Request / Response schemas ────────────────────────────────────────────────

class TransactionFeatures(BaseModel):
    transaction_id: str
    amount: float
    transaction_type: str           # "send" | "cashout" | "deposit"
    sender_balance_before: float
    sender_balance_after: float
    hour_of_day: int


class PredictionResponse(BaseModel):
    transaction_id: str
    fraud_probability: float
    is_fraud: bool
    shap_values: Dict[str, float]
    top_features: List[Dict[str, Any]]


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.post("/", response_model=PredictionResponse)
async def predict_fraud(features: TransactionFeatures):
    if not _model_ready and not _load_artifacts():
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Run train.py and rebuild the container.",
        )

    x = build_features(
        amount=features.amount,
        transaction_type=features.transaction_type,
        sender_balance_before=features.sender_balance_before,
        sender_balance_after=features.sender_balance_after,
        hour_of_day=features.hour_of_day,
    ).reshape(1, -1)

    import pandas as pd
    x_df = pd.DataFrame(x, columns=FEATURES)

    fraud_prob = float(_model.predict_proba(x_df)[0, 1])
    is_fraud   = fraud_prob >= 0.5

    # SHAP values
    shap_dict: Dict[str, float] = {}
    top_features: List[Dict[str, Any]] = []

    if _explainer is not None:
        sv = _explainer.shap_values(x_df)
        if isinstance(sv, list):
            sv = sv[1]          # class-1 SHAP values for binary classifiers
        sv = sv[0]              # first (only) row

        shap_dict = {feat: round(float(val), 6) for feat, val in zip(FEATURES, sv)}
        sorted_feats = sorted(shap_dict.items(), key=lambda kv: abs(kv[1]), reverse=True)
        top_features = [
            {"feature": k, "shap_value": v, "feature_value": round(float(x_df[k].iloc[0]), 4)}
            for k, v in sorted_feats[:5]
        ]

    return PredictionResponse(
        transaction_id=features.transaction_id,
        fraud_probability=round(fraud_prob, 6),
        is_fraud=is_fraud,
        shap_values=shap_dict,
        top_features=top_features,
    )


@router.get("/model-stats")
async def model_stats():
    if not _model_ready and not _load_artifacts():
        return {"status": "no_model_loaded", "message": "Run train.py to train the model"}

    return {
        "status": "ready",
        "model": "XGBoost",
        "features": FEATURES,
        "metrics": _metrics or {},
    }
