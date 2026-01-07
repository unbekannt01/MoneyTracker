// src/components/EditTransactionForm.js

"use client"

import { useState } from "react"
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native"

const COLORS = {
  primary: "#6366F1",
  success: "#10B981",
  expense: "#8B5CF6",
}

const INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Gift", "Other"]
const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Groceries",
  "Transport",
  "Entertainment",
  "Shopping",
  "Bills",
  "Health",
  "Other",
]

export default function EditTransactionForm({ transaction, onClose, onSubmit }) {
  const [type, setType] = useState(transaction.type)
  const [amount, setAmount] = useState(transaction.amount.toString())
  const [category, setCategory] = useState(transaction.category)
  const [description, setDescription] = useState(transaction.description || "")
  const [date, setDate] = useState(transaction.dateTime.split(" ")[0])
  const [time, setTime] = useState(transaction.dateTime.split(" ")[1] || "")

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const handleSubmit = () => {
    if (!amount || isNaN(amount) || Number.parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount")
      return
    }

    const updatedTransaction = {
      ...transaction,
      type,
      amount: Number.parseFloat(amount),
      category,
      description: description.trim(),
      dateTime: `${date} ${time}`,
    }

    onSubmit(updatedTransaction)
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButtonContainer} activeOpacity={0.7}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Transaction</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Type</Text>
          <View style={styles.typeSelector}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === "income" && { backgroundColor: COLORS.success, borderColor: COLORS.success },
              ]}
              onPress={() => {
                setType("income")
                setCategory("Salary")
              }}
              activeOpacity={0.7}
            >
              <Text style={[styles.typeText, type === "income" && styles.typeTextActive]}>💰 Income</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeButton,
                type === "expense" && { backgroundColor: COLORS.expense, borderColor: COLORS.expense },
              ]}
              onPress={() => {
                setType("expense")
                setCategory("Food & Dining")
              }}
              activeOpacity={0.7}
            >
              <Text style={[styles.typeText, type === "expense" && styles.typeTextActive]}>💸 Expense</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Amount</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor="#64748B"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Category</Text>
          <View style={styles.categoryGrid}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryButton,
                  category === cat && { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
                ]}
                onPress={() => setCategory(cat)}
                activeOpacity={0.7}
              >
                <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Description (Optional)</Text>
          <TextInput
            style={styles.descriptionInput}
            placeholder="Add notes..."
            placeholderTextColor="#64748B"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Date</Text>
          <TextInput
            style={styles.dateInput}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#64748B"
            value={date}
            onChangeText={setDate}
            keyboardType="default"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Time</Text>
          <TextInput
            style={styles.timeInput}
            placeholder="HH:MM"
            placeholderTextColor="#64748B"
            value={time}
            onChangeText={setTime}
            keyboardType="default"
          />
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <View style={styles.submitContainer}>
        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: type === "income" ? COLORS.success : COLORS.expense }]}
          onPress={handleSubmit}
          activeOpacity={0.8}
        >
          <Text style={styles.submitButtonText}>✅ Update Transaction</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  closeButtonContainer: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
  },
  closeButton: {
    fontSize: 20,
    color: "#6B7280",
    fontWeight: "300",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1F2937",
    letterSpacing: -0.3,
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  typeSelector: {
    flexDirection: "row",
    gap: 10,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E5E7EB",
  },
  typeText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#6B7280",
  },
  typeTextActive: {
    color: "#FFFFFF",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    paddingLeft: 14,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: "800",
    color: "#6366F1",
  },
  amountInput: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  dateInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    padding: 12,
    color: "#1F2937",
    fontSize: 14,
    fontFamily: "monospace",
  },
  timeInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    padding: 12,
    color: "#1F2937",
    fontSize: 14,
    fontFamily: "monospace",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryButton: {
    width: "48%",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
  },
  categoryTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  descriptionInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    padding: 12,
    color: "#1F2937",
    fontSize: 13,
    textAlignVertical: "top",
    minHeight: 72,
  },
  bottomSpacing: {
    height: 16,
  },
  submitContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  submitButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
})