"use client"

import { useState, useMemo } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert, Modal, TextInput } from "react-native"
import {
  exportToPDF,
  exportDateRangeToPDF,
  exportMonthToPDF,
} from "../utils/pdfExport"

export default function PassbookScreen({ transactions, onDeleteTransaction, colors }) {
  const [filterType, setFilterType] = useState("all")
  const [showExportModal, setShowExportModal] = useState(false)
  const [exportType, setExportType] = useState("dateRange") // "dateRange" or "month"
  
  // Default dates: last 30 days
  const getDefaultStartDate = () => {
    const date = new Date()
    date.setDate(date.getDate() - 30)
    return date.toISOString().split("T")[0]
  }
  
  const [startDate, setStartDate] = useState(getDefaultStartDate())
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0])
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [isExporting, setIsExporting] = useState(false)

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

  const handleExport = async () => {
    if (isExporting) return

    try {
      setIsExporting(true)

      if (exportType === "dateRange") {
        if (!startDate || !endDate) {
          Alert.alert("Error", "Please select both start date and end date")
          setIsExporting(false)
          return
        }

        if (new Date(startDate) > new Date(endDate)) {
          Alert.alert("Error", "Start date cannot be after end date")
          setIsExporting(false)
          return
        }

        await exportDateRangeToPDF(transactions, startDate, endDate)
        Alert.alert("Success", "PDF successfully exported!")
        setShowExportModal(false)
        setStartDate("")
        setEndDate("")
      } else {
        // Month-wise export
        await exportMonthToPDF(transactions, selectedYear, selectedMonth)
        Alert.alert("Success", "PDF successfully exported!")
        setShowExportModal(false)
      }
    } catch (error) {
      console.error("Export error:", error)
      Alert.alert("Error", "PDF export error: " + error.message)
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportAll = async () => {
    if (isExporting) return

    try {
      setIsExporting(true)
      await exportToPDF(transactions, "Complete Expense Report")
      Alert.alert("Success", "PDF successfully exported!")
    } catch (error) {
      console.error("Export error:", error)
      Alert.alert("Error", "PDF export error: " + error.message)
    } finally {
      setIsExporting(false)
    }
  }

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  return (
    <SafeAreaView style={styles.container}>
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
              onPress={() => setShowExportModal(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.exportButtonText}>📄 Export</Text>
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
                  <TouchableOpacity
                    key={transaction.id}
                    style={[
                      styles.transactionCard,
                      index === groupedTransactions[date].length - 1 && styles.lastCard,
                      { borderLeftColor: transaction.type === "income" ? colors.success : colors.expense },
                    ]}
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
                ))}
              </View>
            </View>
          ))
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Export Modal */}
      <Modal visible={showExportModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>📄 Export to PDF</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowExportModal(false)
                  setStartDate(getDefaultStartDate())
                  setEndDate(new Date().toISOString().split("T")[0])
                }}
                style={styles.modalCloseButton}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.exportTypeContainer}>
                <TouchableOpacity
                  style={[
                    styles.exportTypeButton,
                    exportType === "dateRange" && styles.exportTypeButtonActive,
                  ]}
                  onPress={() => setExportType("dateRange")}
                >
                  <Text
                    style={[
                      styles.exportTypeText,
                      exportType === "dateRange" && styles.exportTypeTextActive,
                    ]}
                  >
                    📅 Date Range
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.exportTypeButton, exportType === "month" && styles.exportTypeButtonActive]}
                  onPress={() => setExportType("month")}
                >
                  <Text
                    style={[styles.exportTypeText, exportType === "month" && styles.exportTypeTextActive]}
                  >
                    📆 Month Wise
                  </Text>
                </TouchableOpacity>
              </View>

              {exportType === "dateRange" ? (
                <View style={styles.dateRangeContainer}>
                  <View style={styles.dateInputGroup}>
                    <Text style={styles.dateLabel}>Start Date (YYYY-MM-DD)</Text>
                    <TextInput
                      style={styles.dateInput}
                      value={startDate}
                      onChangeText={setStartDate}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="default"
                    />
                    <Text style={styles.dateHint}>Example: 2024-01-01</Text>
                  </View>
                  <View style={styles.dateInputGroup}>
                    <Text style={styles.dateLabel}>End Date (YYYY-MM-DD)</Text>
                    <TextInput
                      style={styles.dateInput}
                      value={endDate}
                      onChangeText={setEndDate}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="default"
                    />
                    <Text style={styles.dateHint}>Example: 2024-12-31</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.monthContainer}>
                  <View style={styles.monthInputGroup}>
                    <Text style={styles.dateLabel}>Month</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.monthScroll}>
                      {monthNames.map((month, index) => (
                        <TouchableOpacity
                          key={index}
                          style={[
                            styles.monthButton,
                            selectedMonth === index && styles.monthButtonActive,
                          ]}
                          onPress={() => setSelectedMonth(index)}
                        >
                          <Text
                            style={[
                              styles.monthButtonText,
                              selectedMonth === index && styles.monthButtonTextActive,
                            ]}
                          >
                            {month.substring(0, 3)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                  <View style={styles.monthInputGroup}>
                    <Text style={styles.dateLabel}>Year</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.monthScroll}>
                      {years.map((year) => (
                        <TouchableOpacity
                          key={year}
                          style={[styles.monthButton, selectedYear === year && styles.monthButtonActive]}
                          onPress={() => setSelectedYear(year)}
                        >
                          <Text
                            style={[
                              styles.monthButtonText,
                              selectedYear === year && styles.monthButtonTextActive,
                            ]}
                          >
                            {year}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              )}

              <View style={styles.exportActions}>
                <TouchableOpacity
                  style={[styles.exportActionButton, styles.exportAllButton]}
                  onPress={handleExportAll}
                  disabled={isExporting}
                >
                  <Text style={styles.exportActionButtonText}>
                    {isExporting ? "Exporting..." : "📄 Export All"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.exportActionButton, styles.exportFilteredButton]}
                  onPress={handleExport}
                  disabled={isExporting}
                >
                  <Text style={styles.exportActionButtonText}>
                    {isExporting ? "Exporting..." : "📄 Export Filtered"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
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
    marginBottom: 6,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderLeftWidth: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  lastCard: {
    marginBottom: 0,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1F2937",
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCloseText: {
    fontSize: 18,
    color: "#6B7280",
    fontWeight: "300",
  },
  modalBody: {
    padding: 16,
  },
  exportTypeContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  exportTypeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  exportTypeButtonActive: {
    backgroundColor: "#6366F1",
    borderColor: "#6366F1",
  },
  exportTypeText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#6B7280",
  },
  exportTypeTextActive: {
    color: "#FFFFFF",
  },
  dateRangeContainer: {
    gap: 16,
    marginBottom: 20,
  },
  dateInputGroup: {
    marginBottom: 12,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dateInput: {
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: "#1F2937",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    fontFamily: "monospace",
  },
  dateHint: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 4,
    fontStyle: "italic",
  },
  monthContainer: {
    gap: 16,
    marginBottom: 20,
  },
  monthInputGroup: {
    marginBottom: 16,
  },
  monthScroll: {
    marginTop: 8,
  },
  monthButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    marginRight: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  monthButtonActive: {
    backgroundColor: "#6366F1",
    borderColor: "#6366F1",
  },
  monthButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#6B7280",
  },
  monthButtonTextActive: {
    color: "#FFFFFF",
  },
  exportActions: {
    gap: 12,
    marginTop: 10,
  },
  exportActionButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  exportAllButton: {
    backgroundColor: "#10B981",
  },
  exportFilteredButton: {
    backgroundColor: "#6366F1",
  },
  exportActionButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
})
