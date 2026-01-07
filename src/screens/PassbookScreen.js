// src/screens/PassbookScreen.js

"use client"

import { useMemo, useState } from "react"
import { Alert, Modal, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import EditTransactionForm from "../components/EditTransactionForm"
import { generatePassbookPDF } from "../utils/pdfPassbook"

export default function PassbookScreen({ transactions, onDeleteTransaction, colors }) {
  const [filterType, setFilterType] = useState("all")
  const [isExporting, setIsExporting] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)

  const filteredTransactions = useMemo(() => {
    if (filterType === "all") return transactions
    return transactions.filter((t) => t.type === filterType)
  }, [transactions, filterType])

  const handleDelete = (id) => {
    Alert.alert("Delete Transaction", "Are you sure you want to delete this transaction?", [
      { text: "Cancel", onPress: () => {} },
      {
        text: "Delete",
        onPress: () => onDeleteTransaction(id),
        style: "destructive",
      },
    ])
  }

  const handleEditPress = (transaction) => {
    setEditingTransaction(transaction)
    setShowEditModal(true)
  }

  const handleEditSubmit = (updatedTransaction) => {
    // Delete old and add new
    onDeleteTransaction(updatedTransaction.id)
    // The app will handle adding the updated transaction
    Alert.alert("✅ Success", "Transaction updated successfully!")
    setShowEditModal(false)
    setEditingTransaction(null)
  }

  const groupedTransactions = useMemo(() => {
    const groups = {}

    filteredTransactions.forEach((transaction) => {
      const dateOnly = transaction.dateTime.split(" ")[0]
      if (!groups[dateOnly]) {
        groups[dateOnly] = []
      }
      groups[dateOnly].push(transaction)
    })

    return groups
  }, [filteredTransactions])

  const sortedDates = useMemo(
    () => Object.keys(groupedTransactions).sort((a, b) => new Date(b) - new Date(a)),
    [groupedTransactions],
  )

  const handleGeneratePassbook = async () => {
    if (isExporting) return

    try {
      setIsExporting(true)
      const result = await generatePassbookPDF(transactions)

      if (result.success) {
        Alert.alert(
          "✅ Success",
          "Passbook PDF generated and ready to share!",
          [{ text: "OK" }]
        )
      } else {
        Alert.alert("❌ Error", result.message)
      }
    } catch (error) {
      console.error("Error:", error)
      Alert.alert("❌ Error", error.message || "Failed to generate PDF")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>📖 Passbook</Text>
          <Text style={styles.headerSubtitle}>Complete transaction history</Text>
        </View>
        <View style={styles.headerRight}>
          {filteredTransactions.length > 0 && (
            <Text style={styles.headerCount}>{filteredTransactions.length} items</Text>
          )}
          {filteredTransactions.length > 0 && (
            <TouchableOpacity
              style={styles.exportButton}
              onPress={handleGeneratePassbook}
              disabled={isExporting}
              activeOpacity={0.7}
            >
              <Text style={styles.exportButtonText}>
                {isExporting ? "..." : "📥 Generate"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filterType === "all" && styles.filterButtonActive]}
          onPress={() => setFilterType("all")}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterText, filterType === "all" && styles.filterTextActive]}>All</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filterType === "income" && { ...styles.filterButtonActive, backgroundColor: colors.success },
          ]}
          onPress={() => setFilterType("income")}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterText, filterType === "income" && styles.filterTextActive]}>💰 Income</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filterType === "expense" && { ...styles.filterButtonActive, backgroundColor: colors.expense },
          ]}
          onPress={() => setFilterType("expense")}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterText, filterType === "expense" && styles.filterTextActive]}>💸 Expense</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {sortedDates.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>📋</Text>
            <Text style={styles.emptyStateText}>No transactions found</Text>
            <Text style={styles.emptyStateSubtext}>Try changing the filter</Text>
          </View>
        ) : (
          sortedDates.map((date, dateIndex) => (
            <View key={date} style={dateIndex > 0 && styles.dateGroup}>
              <View style={styles.dateHeaderContainer}>
                <Text style={styles.dateHeader}>{formatDate(date)}</Text>
                <Text style={styles.dateCount}>{groupedTransactions[date].length} items</Text>
              </View>

              <View style={styles.transactionsGroup}>
                {groupedTransactions[date].map((transaction, index) => (
                  <View key={transaction.id}>
                    <TouchableOpacity
                      style={[
                        styles.transactionCard,
                        { borderLeftColor: transaction.type === "income" ? colors.success : colors.expense },
                      ]}
                      onPress={() => handleEditPress(transaction)}
                      onLongPress={() => handleDelete(transaction.id)}
                      delayLongPress={300}
                      activeOpacity={0.7}
                    >
                      <View style={styles.cardLeft}>
                        <View
                          style={[
                            styles.categoryIcon,
                            {
                              backgroundColor:
                                transaction.type === "income" ? "#ECFDF5" : "#F5F3FF",
                            },
                          ]}
                        >
                          <Text style={styles.icon}>{getCategoryIcon(transaction.category)}</Text>
                        </View>

                        <View style={styles.cardInfo}>
                          <Text style={styles.transactionCategory} numberOfLines={1}>
                            {transaction.category}
                          </Text>
                          <Text style={styles.transactionTime}>{transaction.dateTime.split(" ")[1]}</Text>
                        </View>
                      </View>

                      <Text
                        style={[styles.amount, { color: transaction.type === "income" ? colors.success : colors.expense }]}
                      >
                        {transaction.type === "income" ? "+" : "-"}₹
                        {transaction.amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                      </Text>
                    </TouchableOpacity>

                    {transaction.description && (
                      <View style={styles.descriptionBox}>
                        <Text style={styles.descriptionIcon}>📝</Text>
                        <Text style={styles.descriptionText}>{transaction.description}</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </View>
          ))
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={showEditModal} animationType="slide" transparent={false}>
        {editingTransaction && (
          <EditTransactionForm
            transaction={editingTransaction}
            onClose={() => {
              setShowEditModal(false)
              setEditingTransaction(null)
            }}
            onSubmit={handleEditSubmit}
          />
        )}
      </Modal>
    </SafeAreaView>
  )
}

function formatDate(dateString) {
  const date = new Date(dateString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (dateString === today.toISOString().split("T")[0]) {
    return "Today"
  } else if (dateString === yesterday.toISOString().split("T")[0]) {
    return "Yesterday"
  } else {
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }
}

function getCategoryIcon(category) {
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#1F2937",
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
  headerCount: {
    fontSize: 10,
    color: "#6B7280",
    fontWeight: "700",
    textTransform: "uppercase",
    marginTop: 4,
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
    marginBottom: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: "#6366F1",
    borderColor: "#6366F1",
  },
  filterText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 0.3,
  },
  filterTextActive: {
    color: "#FFFFFF",
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 56,
    paddingHorizontal: 20,
  },
  emptyStateIcon: {
    fontSize: 44,
    marginBottom: 10,
  },
  emptyStateText: {
    fontSize: 15,
    color: "#6B7280",
    fontWeight: "700",
    marginBottom: 5,
  },
  emptyStateSubtext: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  dateGroup: {
    marginTop: 16,
  },
  dateHeaderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginTop: 10,
  },
  dateHeader: {
    fontSize: 11,
    fontWeight: "800",
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  dateCount: {
    fontSize: 10,
    color: "#9CA3AF",
    fontWeight: "600",
  },
  transactionsGroup: {
    gap: 6,
  },
  transactionCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderLeftWidth: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    fontSize: 18,
  },
  cardInfo: {
    flex: 1,
  },
  transactionCategory: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 3,
  },
  transactionTime: {
    fontSize: 10,
    color: "#6B7280",
    fontWeight: "500",
  },
  amount: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  descriptionBox: {
    flexDirection: "row",
    backgroundColor: "#FFFACD",
    marginTop: 6,
    marginHorizontal: 12,
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#FFC107",
    alignItems: "flex-start",
    gap: 8,
  },
  descriptionIcon: {
    fontSize: 14,
  },
  descriptionText: {
    fontSize: 11,
    color: "#8B6914",
    flex: 1,
  },
  bottomSpacing: {
    height: 90,
  },
  headerRight: {
    alignItems: "flex-end",
    gap: 6,
  },
  exportButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#6366F1",
    marginTop: 4,
  },
  exportButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
})