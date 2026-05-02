-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────────
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    pin_hash VARCHAR(255) NOT NULL,
    balance DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    account_type VARCHAR(20) NOT NULL DEFAULT 'client', -- client | merchant | admin
    status VARCHAR(20) NOT NULL DEFAULT 'active',       -- active | frozen | locked
    failed_pin_attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- TRANSACTIONS
-- ─────────────────────────────────────────────
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES users(id),
    receiver_id UUID REFERENCES users(id),
    amount DECIMAL(15,2) NOT NULL,
    transaction_type VARCHAR(20) NOT NULL, -- send | cashout | deposit | transfer
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending | completed | rejected | blocked
    severity VARCHAR(10),                           -- LOW | MEDIUM | HIGH | BLOCKED
    otp_required BOOLEAN NOT NULL DEFAULT FALSE,
    otp_verified BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- FRAUD ALERTS
-- ─────────────────────────────────────────────
CREATE TABLE fraud_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES transactions(id),
    -- Rule engine
    rules_triggered JSONB DEFAULT '[]',     -- [{name, description, threshold}]
    rules_score DECIMAL(5,4) DEFAULT 0,
    -- XGBoost
    ml_score DECIMAL(5,4),
    shap_values JSONB DEFAULT '{}',         -- {feature: value}
    top_features JSONB DEFAULT '[]',        -- [{feature, impact, value}]
    -- GAT
    gnn_score DECIMAL(5,4),
    attention_weights JSONB DEFAULT '[]',   -- [{source, target, weight}]
    subgraph JSONB DEFAULT '{}',            -- {nodes: [], edges: []}
    -- Aggregated result
    aggregated_score DECIMAL(5,4),
    severity VARCHAR(10) NOT NULL,
    -- Admin action
    admin_action VARCHAR(20) DEFAULT 'pending', -- pending | approved | rejected
    admin_id UUID REFERENCES users(id),
    admin_note TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- OTP TOKENS
-- ─────────────────────────────────────────────
CREATE TABLE otp_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    token VARCHAR(6) NOT NULL,
    transaction_ref UUID,
    expires_at TIMESTAMPTZ NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- AUDIT LOG
-- ─────────────────────────────────────────────
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(50),   -- transaction | user | rule | model
    target_id UUID,
    details JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- MODEL FEEDBACK  (admin decisions → retraining data)
-- ─────────────────────────────────────────────
CREATE TABLE model_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES transactions(id),
    fraud_alert_id UUID NOT NULL REFERENCES fraud_alerts(id),
    admin_decision VARCHAR(20) NOT NULL, -- fraud_confirmed | false_positive
    ml_score DECIMAL(5,4),
    gnn_score DECIMAL(5,4),
    transaction_features JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- FRAUD RULES  (configurable via admin dashboard)
-- ─────────────────────────────────────────────
CREATE TABLE fraud_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    threshold_value DECIMAL(15,2),
    time_window_minutes INTEGER,
    is_hard_block BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    weight DECIMAL(5,4) NOT NULL DEFAULT 0.5,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- GRAPH EDGES  (transaction graph for GNN)
-- ─────────────────────────────────────────────
CREATE TABLE graph_edges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL REFERENCES users(id),
    receiver_id UUID NOT NULL REFERENCES users(id),
    transaction_id UUID NOT NULL REFERENCES transactions(id),
    amount DECIMAL(15,2) NOT NULL,
    transaction_type VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- MODEL VERSIONS
-- ─────────────────────────────────────────────
CREATE TABLE model_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_type VARCHAR(20) NOT NULL,   -- xgboost | gat
    version VARCHAR(50) NOT NULL,
    precision_score DECIMAL(5,4),
    recall_score DECIMAL(5,4),
    f1_score DECIMAL(5,4),
    training_samples INTEGER,
    model_path VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    trained_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- AGGREGATOR CONFIG  (layer weights, editable by admin)
-- ─────────────────────────────────────────────
CREATE TABLE aggregator_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rules_weight DECIMAL(5,4) NOT NULL DEFAULT 0.40,
    ml_weight DECIMAL(5,4) NOT NULL DEFAULT 0.30,
    gnn_weight DECIMAL(5,4) NOT NULL DEFAULT 0.30,
    low_threshold DECIMAL(5,4) NOT NULL DEFAULT 0.30,
    medium_threshold DECIMAL(5,4) NOT NULL DEFAULT 0.60,
    high_threshold DECIMAL(5,4) NOT NULL DEFAULT 0.80,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────────
CREATE INDEX idx_transactions_sender ON transactions(sender_id);
CREATE INDEX idx_transactions_receiver ON transactions(receiver_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created ON transactions(created_at);
CREATE INDEX idx_fraud_alerts_transaction ON fraud_alerts(transaction_id);
CREATE INDEX idx_fraud_alerts_action ON fraud_alerts(admin_action);
CREATE INDEX idx_graph_edges_sender ON graph_edges(sender_id);
CREATE INDEX idx_graph_edges_receiver ON graph_edges(receiver_id);
CREATE INDEX idx_otp_user ON otp_tokens(user_id);

-- ─────────────────────────────────────────────
-- SEED DATA
-- ─────────────────────────────────────────────

-- Default fraud rules
INSERT INTO fraud_rules (rule_name, description, threshold_value, time_window_minutes, is_hard_block, weight) VALUES
('MAX_TRANSACTION_AMOUNT',  'Single transaction exceeds maximum limit (XAF)',       500000, NULL, FALSE, 0.6),
('VELOCITY_LIMIT',          'More than N transactions within 1 hour',               5,      60,   FALSE, 0.7),
('DUPLICATE_TRANSACTION',   'Same amount to same recipient within time window',      NULL,   5,    FALSE, 0.8),
('BALANCE_DRAIN',           'Account balance drops by more than 90% in one go',     90,     NULL, FALSE, 0.7),
('UNUSUAL_HOURS',           'Transaction initiated between 02:00 and 04:00',         NULL,   NULL, FALSE, 0.4),
('RAPID_SUCCESSION',        'More than 3 transactions within 5 minutes (hard block)',3,      5,    TRUE,  1.0);

-- Default aggregator config
INSERT INTO aggregator_config (rules_weight, ml_weight, gnn_weight) VALUES (0.40, 0.30, 0.30);

-- Default admin account  (PIN: 123456 — change immediately)
INSERT INTO users (phone_number, full_name, email, pin_hash, balance, account_type)
VALUES (
    '000000000',
    'System Admin',
    'admin@frauddetect.local',
    '$2a$10$Ru497a186cHqf2JMVb6pWuhQs/ZzMe0FfRUUQ/d0/eM4QQ09LoeWu', -- bcrypt of "123456"
    0,
    'admin'
);
