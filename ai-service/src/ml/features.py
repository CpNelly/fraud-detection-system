from typing import Dict, Any
import numpy as np

FEATURES = [
    "amount",
    "type_encoded",
    "old_bal_initiator",
    "new_bal_initiator",
    "balance_drain_ratio",
    "balance_diff_orig",
    "hour_of_day",
]

# Maps transaction type strings to integer codes
# Dataset types: PAYMENT, TRANSFER, WITHDRAWAL, DEPOSIT, DEBIT
# Backend types (mapped from frontend): send→TRANSFER, cashout→WITHDRAWAL, deposit→DEPOSIT
TYPE_MAP: Dict[str, int] = {
    "PAYMENT":    0,
    "TRANSFER":   1,
    "WITHDRAWAL": 2,
    "DEPOSIT":    3,
    "DEBIT":      4,
}

# NestJS TransactionType → dataset type
BACKEND_TYPE_MAP: Dict[str, str] = {
    "send":    "TRANSFER",
    "cashout": "WITHDRAWAL",
    "deposit": "DEPOSIT",
}


def build_features(
    amount: float,
    transaction_type: str,          # "send" | "cashout" | "deposit" (backend) OR dataset type string
    sender_balance_before: float,
    sender_balance_after: float,
    hour_of_day: int,
) -> np.ndarray:
    """
    Build a 1-D feature vector matching the order in FEATURES.
    Accepts both backend type strings ("send") and raw dataset type strings ("TRANSFER").
    """
    raw_type = BACKEND_TYPE_MAP.get(transaction_type, transaction_type.upper())
    type_encoded = TYPE_MAP.get(raw_type, 1)  # default to TRANSFER if unknown

    balance_drain_ratio = amount / (sender_balance_before + 1.0)
    balance_diff_orig   = sender_balance_before - sender_balance_after

    return np.array([
        amount,
        type_encoded,
        sender_balance_before,
        sender_balance_after,
        balance_drain_ratio,
        balance_diff_orig,
        hour_of_day,
    ], dtype=np.float32)
