"use client"

import { useState } from "react"
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { generatePassbookPDF } from "../utils/pdfPassbook"

export default function SettingsScreen({ transactions, colors }) {
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGeneratePassbook = async () => {
    if (isGenerating || transactions.length === 0) return

    try {
      setIsGenerating(true)
      const result = await generatePassbookPDF(transactions)

      if (result.success) {
        Alert.alert(
          "✅ Success",
          `Passbook PDF generated!\n\nYou can:\n• Save to Google Drive\n• Share via Email\n• Share via WhatsApp\n• Send to any app`,
          [{ text: "OK" }]
        )
      } else {
        Alert.alert("❌ Error", result.message)
      }
    } catch (error) {
      Alert.alert("❌ Error", error.message)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚙️ Settings</Text>
        <Text style={styles.headerSubtitle}>Generate Bank-style Passbook</Text>
      </View>

      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Feature */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Generate Passbook PDF</Text>
          <Text style={styles.sectionDescription}>
            {transactions.length === 0
              ? "No transactions to export"
              : `Generate passbook from ${transactions.length} transactions`}
          </Text>

          {/* Passbook Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>📖</Text>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>Bank-style Passbook</Text>
                <Text style={styles.cardDescription}>
                  Professional statement like bank passbook with running balance
                </Text>
              </View>
            </View>

            <View style={styles.features}>
              <View style={styles.featureItem}>
                <Text style={styles.featureCheck}>✅</Text>
                <Text style={styles.featureText}>Shows all transactions</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureCheck}>✅</Text>
                <Text style={styles.featureText}>Displays running balance</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureCheck}>✅</Text>
                <Text style={styles.featureText}>Total income & expense summary</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureCheck}>✅</Text>
                <Text style={styles.featureText}>Professional bank-like design</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureCheck}>✅</Text>
                <Text style={styles.featureText}>Share anywhere - Email, Drive, etc.</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.actionButton, styles.passbookButton]}
              onPress={handleGeneratePassbook}
              disabled={isGenerating || transactions.length === 0}
              activeOpacity={0.7}
            >
              {isGenerating ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.actionButtonText}>
                  📥 Generate Passbook PDF
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* What's Included */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Whats in Passbook?</Text>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>📅 Transaction Details</Text>
            <Text style={styles.infoText}>• Date & Time of each transaction</Text>
            <Text style={styles.infoText}>• Category & Description</Text>
            <Text style={styles.infoText}>• Type (Credit/Debit)</Text>
            <Text style={styles.infoText}>• Amount</Text>
            <Text style={styles.infoText}>• Running Balance</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>💰 Summary Section</Text>
            <Text style={styles.infoText}>• Total Income (सभी जमा राशि)</Text>
            <Text style={styles.infoText}>• Total Expense (सभी खर्च)</Text>
            <Text style={styles.infoText}>• Current Balance (बाकी राशि)</Text>
            <Text style={styles.infoText}>• Transaction Count</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>🎨 Professional Design</Text>
            <Text style={styles.infoText}>• Bank passbook style layout</Text>
            <Text style={styles.infoText}>• Clear & easy to read</Text>
            <Text style={styles.infoText}>• Color-coded income/expense</Text>
            <Text style={styles.infoText}>• Running balance tracking</Text>
            <Text style={styles.infoText}>• Print-ready format</Text>
          </View>
        </View>

        {/* How to Use */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 How to Use</Text>

          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Generate Passbook</Text>
              <Text style={styles.stepText}>
                Tap the Generate Passbook PDF button above
              </Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Share Dialog Opens</Text>
              <Text style={styles.stepText}>
                Choose where to save/share the PDF
              </Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Save or Share</Text>
              <Text style={styles.stepText}>
                Save to Google Drive, Email, WhatsApp, or any other app
              </Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>4</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>View Anytime</Text>
              <Text style={styles.stepText}>
                Open PDF on any device - looks like bank passbook!
              </Text>
            </View>
          </View>
        </View>

        {/* Where to Save */}
        <View style={styles.section}>
          <View style={styles.tipCard}>
            <Text style={styles.tipIcon}>💾</Text>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Where Can You Save?</Text>
              <Text style={styles.tipText}>📱 Google Drive - Cloud backup</Text>
              <Text style={styles.tipText}>📧 Email - Send to yourself</Text>
              <Text style={styles.tipText}>💬 WhatsApp - Share with family</Text>
              <Text style={styles.tipText}>☁️ OneDrive/Dropbox - Other clouds</Text>
              <Text style={styles.tipText}>💻 Save locally - On your device</Text>
              <Text style={styles.tipText}>🖨️ Print - Get physical copy</Text>
            </View>
          </View>
        </View>

        {/* Empty State */}
        {transactions.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubtext}>
              Add some transactions first to generate passbook
            </Text>
          </View>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  )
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
  scrollContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1F2937",
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  sectionDescription: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 12,
    fontWeight: "500",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 12,
  },
  cardIcon: {
    fontSize: 28,
    marginTop: 2,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 16,
  },
  features: {
    marginBottom: 12,
    paddingVertical: 8,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  featureCheck: {
    color: "#10B981",
    fontWeight: "bold",
    fontSize: 14,
  },
  featureText: {
    fontSize: 12,
    color: "#374151",
  },
  actionButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  passbookButton: {
    backgroundColor: "#6366F1",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  infoCard: {
    backgroundColor: "#F0F9FF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#3B82F6",
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E40AF",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 11,
    color: "#1E40AF",
    lineHeight: 18,
    marginBottom: 2,
  },
  stepCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    alignItems: "flex-start",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 3,
  },
  stepText: {
    fontSize: 11,
    color: "#6B7280",
    lineHeight: 16,
  },
  tipCard: {
    backgroundColor: "#FFFACD",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#FFC107",
  },
  tipIcon: {
    fontSize: 28,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#8B6914",
    marginBottom: 8,
  },
  tipText: {
    fontSize: 11,
    color: "#8B6914",
    lineHeight: 18,
    marginBottom: 2,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 44,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  bottomSpacing: {
    height: 90,
  },
})