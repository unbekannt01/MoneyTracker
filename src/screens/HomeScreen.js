"use client"

import { useState, useMemo } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, SafeAreaView } from "react-native"
import TransactionForm from "../components/TransactionForm"

export default function HomeScreen({ transactions, onAddTransaction, colors }) {
  const [showModal, setShowModal] = useState(false)

  const { totalIncome, totalExpense, balance } = useMemo(() => {
    let income = 0
    let expense = 0

    transactions.forEach((t) => {
      if (t.type === "income") {
        income += t.amount
      } else {
        expense += t.amount
      }
    })

    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
    }
  }, [transactions])

  const handleAddTransaction = (transaction) => {
    onAddTransaction(transaction)
    setShowModal(false)
  }

  const recentTransactions = transactions.slice(0, 5)

  const getCategoryIcon = (category) => {
    const icons = {
      "Food & Dining": "🍕",
      Groceries: "🛒",
      Transport: "🚗",
      Entertainment: "🎬",
      Shopping: "🛍️",
      Bills: "💡",
      Health: "🏥",
      Other: "📌",
      Salary: "💼",
      Freelance: "💻",
      Investment: "📈",
      Gift: "🎁",
    }
    return icons[category] || "💰"
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>💰 Money Tracker</Text>
            <Text style={styles.headerSubtitle}>Track your finances smartly</Text>
          </View>
        </View>

        <View style={[styles.balanceCard, { backgroundColor: balance >= 0 ? "#10B981" : "#8B5CF6" }]}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Text style={styles.balanceEmoji}>{balance >= 0 ? "📈" : "📉"}</Text>
          </View>
          <Text style={styles.balanceAmount}>
            ₹{Math.abs(balance).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
          </Text>
        </View>

        <View style={styles.summaryContainer}>
          <View style={[styles.summaryBox, { backgroundColor: "#ECFDF5", borderColor: "#10B981" }]}>
            <View style={[styles.summaryIconContainer, { backgroundColor: "#10B98120" }]}>
              <Text style={styles.summaryIcon}>💰</Text>
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryLabel}>Income</Text>
              <Text style={[styles.summaryAmount, { color: "#10B981" }]}>
                ₹{totalIncome.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </Text>
            </View>
          </View>

          <View style={[styles.summaryBox, { backgroundColor: "#F5F3FF", borderColor: "#8B5CF6" }]}>
            <View style={[styles.summaryIconContainer, { backgroundColor: "#8B5CF620" }]}>
              <Text style={styles.summaryIcon}>💸</Text>
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryLabel}>Expense</Text>
              <Text style={[styles.summaryAmount, { color: "#8B5CF6" }]}>
                ₹{totalExpense.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent</Text>
            {recentTransactions.length > 0 && (
              <Text style={styles.sectionCount}>{recentTransactions.length} transactions</Text>
            )}
          </View>

          {recentTransactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>📝</Text>
              <Text style={styles.emptyStateText}>No transactions yet</Text>
              <Text style={styles.emptyStateSubtext}>Tap + to add your first transaction</Text>
            </View>
          ) : (
            <View style={styles.transactionsList}>
              {recentTransactions.map((transaction, index) => (
                <TouchableOpacity
                  key={transaction.id}
                  style={[
                    styles.transactionItem,
                    index === recentTransactions.length - 1 && styles.lastTransactionItem,
                    {
                      borderLeftColor: transaction.type === "income" ? "#10B981" : "#8B5CF6",
                    },
                  ]}
                >
                  <View style={styles.transactionLeft}>
                    <View
                      style={[
                        styles.transactionIconContainer,
                        {
                          backgroundColor:
                            transaction.type === "income" ? "#ECFDF5" : "#F5F3FF",
                        },
                      ]}
                    >
                      <Text style={styles.transactionIcon}>{getCategoryIcon(transaction.category)}</Text>
                    </View>
                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionCategory} numberOfLines={1}>
                        {transaction.category}
                      </Text>
                      <Text style={styles.transactionDate}>
                        {transaction.dateTime.split(" ")[0]} • {transaction.dateTime.split(" ")[1]}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.transactionAmount,
                      { color: transaction.type === "income" ? "#10B981" : "#8B5CF6" },
                    ]}
                  >
                    {transaction.type === "income" ? "+" : "-"}₹
                    {transaction.amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setShowModal(true)} activeOpacity={0.8}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <Modal visible={showModal} animationType="slide" transparent={false}>
        <SafeAreaView style={styles.modalContainer}>
          <TransactionForm onClose={() => setShowModal(false)} onSubmit={handleAddTransaction} />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  header: {
    marginBottom: 16,
    paddingTop: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: "#1F2937",
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  balanceCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  balanceLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
    opacity: 0.95,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  balanceEmoji: {
    fontSize: 20,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  summaryContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  summaryBox: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
  },
  summaryIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryIcon: {
    fontSize: 18,
  },
  summaryContent: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 3,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: "800",
  },
  recentSection: {
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1F2937",
    letterSpacing: -0.3,
  },
  sectionCount: {
    fontSize: 10,
    color: "#6B7280",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  transactionsList: {
    gap: 6,
  },
  transactionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderLeftWidth: 3,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  lastTransactionItem: {
    marginBottom: 0,
  },
  transactionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  transactionIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  transactionIcon: {
    fontSize: 18,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionCategory: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 10,
    color: "#6B7280",
    fontWeight: "500",
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  emptyStateIcon: {
    fontSize: 44,
    marginBottom: 10,
  },
  emptyStateText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 5,
  },
  emptyStateSubtext: {
    fontSize: 12,
    color: "#9CA3AF",
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 80,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: {
    fontSize: 26,
    color: "#FFFFFF",
    fontWeight: "300",
    lineHeight: 26,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  bottomSpacing: {
    height: 90,
  },
})
