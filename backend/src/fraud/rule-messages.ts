export interface RuleMessage {
  message: string;
  detail: string;
  canOverride: boolean;
}

export const RULE_MESSAGES: Record<string, RuleMessage> = {
  MAX_TRANSACTION_AMOUNT: {
    message: 'Transaction amount exceeds the allowed limit',
    detail: 'Single transactions are capped at 500,000 XAF. This limit protects your account from large unauthorised transfers.',
    canOverride: true,
  },
  VELOCITY_LIMIT: {
    message: 'Too many transactions in the past hour',
    detail: 'You\'ve reached the maximum of 5 transactions per hour. This pattern can indicate unauthorised account access.',
    canOverride: true,
  },
  DUPLICATE_TRANSACTION: {
    message: 'This looks like a duplicate payment',
    detail: 'You already sent the same amount to this recipient within the last 5 minutes. If this is intentional, you can proceed.',
    canOverride: true,
  },
  BALANCE_DRAIN: {
    message: 'This transaction would nearly empty your account',
    detail: 'Sending more than 90% of your balance in a single transaction is unusual and may indicate your account has been compromised.',
    canOverride: true,
  },
  UNUSUAL_HOURS: {
    message: 'Transaction attempted at unusual hours',
    detail: 'Transactions between 2:00 AM and 4:00 AM are flagged for security. If this is you, you can proceed.',
    canOverride: true,
  },
  RAPID_SUCCESSION: {
    message: 'Account temporarily locked — too many rapid transactions',
    detail: 'More than 3 transactions were detected within 5 minutes. Your account has been locked briefly to prevent fraud. Please wait 5 minutes before trying again.',
    canOverride: false,
  },
};

export const DEFAULT_RULE_MESSAGE: RuleMessage = {
  message: 'Transaction flagged by security system',
  detail: 'Unusual activity was detected on this transaction. Contact support if you believe this is an error.',
  canOverride: false,
};

export function buildBlockedError(triggeredRuleNames: string[]): {
  message: string;
  detail: string;
  canOverride: boolean;
  rulesBreached: { rule: string; message: string; detail: string }[];
} {
  const rulesBreached = triggeredRuleNames.map((name) => {
    const m = RULE_MESSAGES[name] ?? DEFAULT_RULE_MESSAGE;
    return { rule: name, message: m.message, detail: m.detail };
  });

  // Cannot override if any triggered rule explicitly forbids it
  const canOverride = triggeredRuleNames.every(
    (name) => (RULE_MESSAGES[name] ?? DEFAULT_RULE_MESSAGE).canOverride,
  );

  // Use the most severe triggered rule's message as the primary message
  const primary =
    rulesBreached.find((r) => !(RULE_MESSAGES[r.rule]?.canOverride ?? true)) ??
    rulesBreached[0];

  return {
    message: primary?.message ?? DEFAULT_RULE_MESSAGE.message,
    detail: primary?.detail ?? DEFAULT_RULE_MESSAGE.detail,
    canOverride,
    rulesBreached,
  };
}
