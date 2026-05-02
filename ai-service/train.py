"""
XGBoost fraud detection training script.
Usage:
    python train.py --data /path/to/MoMTSim_dataset.csv
"""
import argparse
import os
import pickle
import json

from typing import Tuple

import numpy as np
import pandas as pd
import xgboost as xgb
import shap
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    classification_report,
    roc_auc_score,
    confusion_matrix,
    average_precision_score,
)

from src.ml.features import FEATURES, TYPE_MAP

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")


def load_and_engineer(csv_path: str) -> Tuple[pd.DataFrame, pd.Series]:
    print(f"[1/5] Loading dataset from {csv_path}...")
    df = pd.read_csv(csv_path)
    print(f"      Rows: {len(df):,}  |  Columns: {list(df.columns)}")
    print(f"      Fraud: {df['isFraud'].sum():,} ({df['isFraud'].mean()*100:.1f}%)")

    print("[2/5] Engineering features...")
    df["type_encoded"]        = df["transactionType"].str.upper().map(TYPE_MAP).fillna(1).astype(int)
    df["balance_drain_ratio"] = df["amount"] / (df["oldBalInitiator"] + 1.0)
    df["balance_diff_orig"]   = df["oldBalInitiator"] - df["newBalInitiator"]
    df["hour_of_day"]         = df["step"] % 24

    feature_cols = [
        "amount",
        "type_encoded",
        "oldBalInitiator",
        "newBalInitiator",
        "balance_drain_ratio",
        "balance_diff_orig",
        "hour_of_day",
    ]

    X = df[feature_cols].copy()
    X.columns = FEATURES          # rename to canonical names
    y = df["isFraud"].astype(int)

    print(f"      Feature matrix: {X.shape}")
    return X, y


def train(X: pd.DataFrame, y: pd.Series) -> Tuple[xgb.XGBClassifier, pd.DataFrame]:
    print("[3/5] Splitting data (80/20)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    print(f"      Train: {len(X_train):,}  |  Test: {len(X_test):,}")

    print("[4/5] Training XGBoost...")
    model = xgb.XGBClassifier(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.1,
        subsample=0.8,
        colsample_bytree=0.8,
        scale_pos_weight=1,       # balanced dataset — keep at 1
        use_label_encoder=False,
        eval_metric="logloss",
        random_state=42,
        n_jobs=-1,
        tree_method="hist",       # fast CPU training
    )
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=50,
    )

    print("[5/5] Evaluating...")
    y_prob = model.predict_proba(X_test)[:, 1]
    y_pred = (y_prob >= 0.5).astype(int)

    auc   = roc_auc_score(y_test, y_prob)
    ap    = average_precision_score(y_test, y_prob)
    cm    = confusion_matrix(y_test, y_pred)
    tn, fp, fn, tp = cm.ravel()

    print("\n── Evaluation Results ──────────────────────────────")
    print(f"  ROC-AUC:           {auc:.4f}")
    print(f"  Avg Precision:     {ap:.4f}")
    print(f"  True Positives:    {tp:,}   False Positives: {fp:,}")
    print(f"  True Negatives:    {tn:,}   False Negatives: {fn:,}")
    print("\n" + classification_report(y_test, y_pred, target_names=["Legit", "Fraud"]))

    metrics = {
        "roc_auc": round(auc, 4),
        "avg_precision": round(ap, 4),
        "tp": int(tp), "fp": int(fp),
        "tn": int(tn), "fn": int(fn),
        "test_size": len(X_test),
        "train_size": len(X_train),
    }

    os.makedirs(MODELS_DIR, exist_ok=True)
    with open(os.path.join(MODELS_DIR, "metrics.json"), "w") as f:
        json.dump(metrics, f, indent=2)

    return model, X_test


def build_shap_explainer(model: xgb.XGBClassifier, X_sample: pd.DataFrame):
    print("\nBuilding SHAP explainer (TreeExplainer)...")
    # Use a 2000-row background sample to keep explainer small
    background = X_sample.sample(min(2000, len(X_sample)), random_state=42)
    explainer = shap.TreeExplainer(model, background)

    explainer_path = os.path.join(MODELS_DIR, "shap_explainer.pkl")
    with open(explainer_path, "wb") as f:
        pickle.dump(explainer, f)
    print(f"  SHAP explainer saved → {explainer_path}")
    return explainer


def save_model(model: xgb.XGBClassifier):
    model_path = os.path.join(MODELS_DIR, "xgboost_model.json")
    model.save_model(model_path)
    print(f"  XGBoost model saved  → {model_path}")


def main():
    parser = argparse.ArgumentParser(description="Train XGBoost fraud detection model")
    parser.add_argument(
        "--data",
        required=True,
        help="Path to MoMTSim CSV dataset",
    )
    args = parser.parse_args()

    X, y = load_and_engineer(args.data)
    model, X_test = train(X, y)
    save_model(model)
    build_shap_explainer(model, X_test)

    print("\n✓ Training complete. Files saved to ai-service/models/")
    print("  Next: run docker compose up --build to load the model into the container.")


if __name__ == "__main__":
    main()
