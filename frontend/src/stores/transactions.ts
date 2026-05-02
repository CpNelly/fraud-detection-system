import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'

export interface RuleBreached {
  rule: string
  message: string
  detail: string
}

export interface FraudBlock {
  canOverride: boolean
  message: string
  detail: string
  rulesBreached: RuleBreached[]
  severity: string
  transactionId: string
}

export interface TxStatusData {
  type: 'send' | 'cashout' | 'deposit'
  amount: number
  transactionId: string
  recipientPhone?: string
  recipientName?: string
  newBalance?: number
}

export const useTransactionStore = defineStore('transactions', () => {
  const transactions = ref<any[]>([])
  const loading      = ref(false)
  const error        = ref<string | null>(null)
  const fraudBlock   = ref<FraudBlock | null>(null)
  const txStatus     = ref<TxStatusData | null>(null)

  function clearFraudBlock() { fraudBlock.value = null }
  function clearTxStatus()   { txStatus.value = null }

  function handleError(e: any, fallback: string) {
    const body = e.response?.data
    if (e.response?.status === 403 && body?.blocked) {
      fraudBlock.value = {
        canOverride:   body.canOverride,
        message:       body.message,
        detail:        body.detail,
        rulesBreached: body.rulesBreached ?? [],
        severity:      body.severity,
        transactionId: body.transactionId,
      }
    } else {
      error.value = body?.message || fallback
    }
  }

  async function fetchTransactions() {
    loading.value = true
    error.value = null
    try {
      const res = await axios.get('/api/transactions/history')
      transactions.value = res.data
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Failed to load transactions'
    } finally {
      loading.value = false
    }
  }

  async function sendMoney(data: {
    receiverPhone: string
    amount: number
    description?: string
    pin: string
    forceOverride?: boolean
  }) {
    loading.value = true
    error.value = null
    fraudBlock.value = null
    try {
      const res = await axios.post('/api/transactions/send', data)
      return res.data
    } catch (e: any) {
      handleError(e, 'Transaction failed')
      return null
    } finally {
      loading.value = false
    }
  }

  async function cashOut(data: { amount: number; pin: string; forceOverride?: boolean }) {
    loading.value = true
    error.value = null
    fraudBlock.value = null
    try {
      const res = await axios.post('/api/transactions/cashout', data)
      return res.data
    } catch (e: any) {
      handleError(e, 'Cash out failed')
      return null
    } finally {
      loading.value = false
    }
  }

  async function deposit(data: { amount: number }) {
    loading.value = true
    error.value = null
    try {
      const res = await axios.post('/api/transactions/deposit', data)
      return res.data
    } catch (e: any) {
      error.value = e.response?.data?.message || 'Deposit failed'
      return null
    } finally {
      loading.value = false
    }
  }

  async function verifyOtp(data: { transactionId: string; otp: string }) {
    loading.value = true
    error.value = null
    try {
      const res = await axios.post('/api/transactions/verify-otp', data)
      return res.data
    } catch (e: any) {
      error.value = e.response?.data?.message || 'OTP verification failed'
      return null
    } finally {
      loading.value = false
    }
  }

  return {
    transactions, loading, error, fraudBlock, txStatus,
    clearFraudBlock, clearTxStatus, fetchTransactions,
    sendMoney, cashOut, deposit, verifyOtp,
  }
})
