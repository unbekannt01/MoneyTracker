"use client"

import { useState, useEffect, useCallback } from "react"
import { View, StyleSheet, StatusBar, TouchableOpacity, Text, SafeAreaView } from "react-native"
import HomeScreen from "./screens/HomeScreen"
import PassbookScreen from "./screens/PassbookScreen"
import { loadTransactions, saveTransactions } from "./utils/storage"

const COLORS = {
  primary: "#6366F1",
  secondary: "#EC4899",
  success: "#10B981",
  danger: "#EF4444",
  background: "#0F172A",
  surface: "#1E293B",
  text: "#F1F5F9",
  textSecondary: "#94A3B8",
  border: "#334155",
}

export default function App() {
  const [activeTab, setActiveTab] = useState("home")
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

  const handleAddTransaction = useCallback((newTransaction) => {
    setTransactions((prevTransactions) => [newTransaction, ...prevTransactions])
  }, [])

  const handleDeleteTransaction = useCallback((id) => {
    setTransactions((prevTransactions) => prevTransactions.filter((t) => t.id !== id))
  }, [])

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      {activeTab === "home" ? (
        <HomeScreen transactions={transactions} onAddTransaction={handleAddTransaction} colors={COLORS} />
      ) : (
        <PassbookScreen transactions={transactions} onDeleteTransaction={handleDeleteTransaction} colors={COLORS} />
      )}

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "home" && styles.activeTab]}
          onPress={() => setActiveTab("home")}
        >
          <Text style={[styles.tabText, activeTab === "home" && styles.activeTabText]}>📊 Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === "passbook" && styles.activeTab]}
          onPress={() => setActiveTab("passbook")}
        >
          <Text style={[styles.tabText, activeTab === "passbook" && styles.activeTabText]}>📖 Passbook</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  loadingText: {
    color: "#F1F5F9",
    fontSize: 18,
    fontWeight: "600",
  },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#334155",
    backgroundColor: "#1E293B",
    paddingBottom: 10,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: 3,
    borderTopColor: "transparent",
  },
  activeTab: {
    borderTopColor: "#6366F1",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#94A3B8",
  },
  activeTabText: {
    color: "#6366F1",
  },
})
