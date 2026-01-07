"use client"

import AsyncStorage from "@react-native-async-storage/async-storage"
import { useCallback, useEffect, useState } from "react"
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import GoogleAccountModal from "../src/components/GoogleAccountModal"
import HomeScreen from "../src/screens/HomeScreen"
import PassbookScreen from "../src/screens/PassbookScreen"
import SettingsScreen from "../src/screens/SettingsScreen"
import { isGoogleAccountConnected } from "../src/utils/googleAuth"
import { getBackupInterval, performAutomaticBackup, shouldBackup } from "../src/utils/googleBackup"
import { loadTransactions, saveTransactions } from "../src/utils/storage"

const COLORS = {
  primary: "#6366F1",
  secondary: "#8B5CF6",
  success: "#10B981",
  expense: "#8B5CF6", // Purple instead of red
  background: "#F8F9FA",
  surface: "#FFFFFF",
  text: "#1F2937",
  textSecondary: "#6B7280",
  border: "#E5E7EB",
  cardBg: "#FFFFFF",
}

export default function Page() {
  const [activeTab, setActiveTab] = useState("home")
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showGoogleModal, setShowGoogleModal] = useState(false)
  const [googleAccountConnected, setGoogleAccountConnected] = useState(false)

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const savedTransactions = await loadTransactions()
        setTransactions(savedTransactions)

        // Check Google account connection
        const isConnected = await isGoogleAccountConnected()
        setGoogleAccountConnected(isConnected)

        // Show Google account modal if not connected (only once)
        const hasShownModal = await AsyncStorage.getItem("HAS_SHOWN_GOOGLE_MODAL")
        if (!isConnected && !hasShownModal) {
          setTimeout(() => {
            setShowGoogleModal(true)
          }, 1000) // Show after 1 second
        }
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

  // Automatic backup scheduler
  useEffect(() => {
    if (loading || transactions.length === 0) return

    const checkAndPerformBackup = async () => {
      try {
        const interval = await getBackupInterval()
        const needsBackup = await shouldBackup(interval)
        
        if (needsBackup) {
          console.log("Performing automatic backup...")
          await performAutomaticBackup(transactions, interval)
        }
      } catch (error) {
        console.error("Automatic backup error:", error)
      }
    }

    // Check backup on app start
    checkAndPerformBackup()

    // Check backup every hour
    const backupInterval = setInterval(checkAndPerformBackup, 60 * 60 * 1000)

    return () => clearInterval(backupInterval)
  }, [transactions, loading])

  const handleAddTransaction = useCallback((newTransaction) => {
    setTransactions((prevTransactions) => [newTransaction, ...prevTransactions])
  }, [])

  const handleDeleteTransaction = useCallback((id) => {
    setTransactions((prevTransactions) => prevTransactions.filter((t) => t.id !== id))
  }, [])

  const handleRestore = useCallback((restoredTransactions) => {
    setTransactions(restoredTransactions)
  }, [])

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {activeTab === "home" ? (
        <HomeScreen transactions={transactions} onAddTransaction={handleAddTransaction} colors={COLORS} />
      ) : activeTab === "passbook" ? (
        <PassbookScreen transactions={transactions} onDeleteTransaction={handleDeleteTransaction} colors={COLORS} />
      ) : (
        <SettingsScreen
          transactions={transactions}
          colors={COLORS}
          onRestore={handleRestore}
        />
      )}

      <SafeAreaView style={styles.tabBarContainer} edges={["bottom"]}>
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setActiveTab("home")}
            activeOpacity={0.7}
          >
            <View style={styles.tabContent}>
              <Text style={styles.tabIcon}>📊</Text>
              <Text style={[styles.tabText, activeTab === "home" && styles.activeTabText]}>Home</Text>
            </View>
            {activeTab === "home" && <View style={styles.tabIndicator} />}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setActiveTab("passbook")}
            activeOpacity={0.7}
          >
            <View style={styles.tabContent}>
              <Text style={styles.tabIcon}>📖</Text>
              <Text style={[styles.tabText, activeTab === "passbook" && styles.activeTabText]}>Passbook</Text>
            </View>
            {activeTab === "passbook" && <View style={styles.tabIndicator} />}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setActiveTab("settings")}
            activeOpacity={0.7}
          >
            <View style={styles.tabContent}>
              <Text style={styles.tabIcon}>⚙️</Text>
              <Text style={[styles.tabText, activeTab === "settings" && styles.activeTabText]}>Settings</Text>
            </View>
            {activeTab === "settings" && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <GoogleAccountModal
        visible={showGoogleModal}
        onClose={async () => {
          setShowGoogleModal(false)
          await AsyncStorage.setItem("HAS_SHOWN_GOOGLE_MODAL", "true")
        }}
        onConnected={async () => {
          setGoogleAccountConnected(true)
          await AsyncStorage.setItem("HAS_SHOWN_GOOGLE_MODAL", "true")
        }}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  loadingText: {
    color: "#1F2937",
    fontSize: 18,
    fontWeight: "600",
  },
  tabBarContainer: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    paddingTop: 8,
    paddingBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    minHeight: 60,
    position: "relative",
  },
  tabContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  tabIcon: {
    fontSize: 22,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#9CA3AF",
    marginTop: 2,
  },
  activeTabText: {
    color: "#6366F1",
    fontWeight: "700",
  },
  tabIndicator: {
    position: "absolute",
    top: 0,
    left: "50%",
    marginLeft: -20,
    width: 40,
    height: 3,
    backgroundColor: "#6366F1",
    borderRadius: 2,
  },
})
