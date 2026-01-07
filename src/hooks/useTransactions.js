"use client"

import { useState, useEffect, useCallback } from "react"
import { loadTransactions, saveTransactions } from "../utils/storage"

export function useTransactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const savedTransactions = await loadTransactions()
        setTransactions(savedTransactions)
      } catch (error) {
        console.error("Error loading transactions:", error)
      } finally {
        setLoading(false)
      }
    }

    initializeApp()
  }, [])

  useEffect(() => {
    if (!loading) {
      saveTransactions(transactions)
    }
  }, [transactions, loading])

  const addTransaction = useCallback((newTransaction) => {
    setTransactions((prevTransactions) => [newTransaction, ...prevTransactions])
  }, [])

  const deleteTransaction = useCallback((id) => {
    setTransactions((prevTransactions) => prevTransactions.filter((t) => t.id !== id))
  }, [])

  return {
    transactions,
    loading,
    addTransaction,
    deleteTransaction,
  }
}
