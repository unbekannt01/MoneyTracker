"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from "react-native"
import {
  getLastBackupDate,
  performAutomaticBackup,
  performManualBackup,
  restoreFromBackup,
  getBackupInterval,
  setBackupInterval,
} from "../utils/googleBackup"
import {
  connectGoogleAccount,
  disconnectGoogleAccount,
  getGoogleAccount,
  isGoogleAccountConnected,
} from "../utils/googleAuth"

export default function SettingsScreen({ transactions, colors, onRestore }) {
  const [lastBackup, setLastBackup] = useState(null)
  const [isBackingUp, setIsBackingUp] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)
  const [backupInterval, setBackupIntervalState] = useState(7)
  const [googleAccount, setGoogleAccount] = useState(null)
  const [isConnecting, setIsConnecting] = useState(false)

  useEffect(() => {
    loadBackupInfo()
  }, [])

  const loadBackupInfo = async () => {
    const lastBackupDate = await getLastBackupDate()
    const interval = await getBackupInterval()
    setLastBackup(lastBackupDate)
    setBackupIntervalState(interval)

    // Load Google account info
    const account = await getGoogleAccount()
    setGoogleAccount(account)
  }

  const handleManualBackup = async () => {
    if (isBackingUp) return

    try {
      setIsBackingUp(true)

      // Check if Google account is connected
      const connected = await isGoogleAccountConnected()
      if (!connected) {
        Alert.alert(
          "Google Account Required",
          "Google account connection is required for backup. Would you like to connect now?",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Connect",
              onPress: async () => {
                await handleConnectGoogle()
              },
            },
          ],
        )
        return
      }

      // Perform manual backup with Google Drive upload
      const result = await performManualBackup(transactions)
      await loadBackupInfo()

      Alert.alert(
        "Success",
        `Backup successfully uploaded to Google Drive!\n\nFile: ${result.fileName}`,
      )
    } catch (error) {
      console.error("Backup error:", error)
      Alert.alert("Error", "Backup error: " + error.message)
    } finally {
      setIsBackingUp(false)
    }
  }

  const handleConnectGoogle = async () => {
    try {
      setIsConnecting(true)
      const result = await connectGoogleAccount()

      if (result.success) {
        await loadBackupInfo()
        Alert.alert("Success", `Google account connected!\nEmail: ${result.account.email}`)
      } else {
        Alert.alert("Error", result.message || "Failed to connect Google account")
      }
    } catch (error) {
      console.error("Error connecting Google account:", error)
      Alert.alert("Error", error.message || "Failed to connect Google account")
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnectGoogle = async () => {
    Alert.alert(
      "Disconnect Google Account",
      "Are you sure? This will disable automatic backup.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Disconnect",
          style: "destructive",
          onPress: async () => {
            try {
              const result = await disconnectGoogleAccount()
              if (result.success) {
                await loadBackupInfo()
                Alert.alert("Success", "Google account disconnected successfully")
              } else {
                Alert.alert("Error", result.message || "Failed to disconnect")
              }
            } catch (error) {
              console.error("Error disconnecting:", error)
              Alert.alert("Error", error.message || "Failed to disconnect")
            }
          },
        },
      ],
    )
  }

  const handleRestore = async () => {
    Alert.alert(
      "Restore Backup",
      "Are you sure? This action will replace your current data.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Restore",
          style: "destructive",
          onPress: async () => {
            try {
              setIsRestoring(true)
              const result = await restoreFromBackup()
              if (result.success) {
                Alert.alert("Success", "Data successfully restored!")
                if (onRestore) {
                  onRestore(result.transactions)
                }
                await loadBackupInfo()
              } else {
                Alert.alert("Error", result.message)
              }
            } catch (error) {
              console.error("Restore error:", error)
              Alert.alert("Error", "Restore error: " + error.message)
            } finally {
              setIsRestoring(false)
            }
          },
        },
      ],
    )
  }

  const handleIntervalChange = async (days) => {
    setBackupIntervalState(days)
    await setBackupInterval(days)
    Alert.alert("Success", `Backup interval set to ${days} days`)
  }

  const formatDate = (date) => {
    if (!date) return "Never"
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚙️ Settings</Text>
        <Text style={styles.headerSubtitle}>Backup & Restore</Text>
      </View>

      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Google Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔐 Google Account</Text>

          {googleAccount ? (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Connected Account</Text>
                <Text style={styles.cardSubtitle}>{googleAccount.email}</Text>
                <Text style={styles.cardSubtitle}>
                  Connected on: {new Date(googleAccount.connectedAt).toLocaleDateString("en-IN")}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.actionButton, styles.disconnectButton]}
                onPress={handleDisconnectGoogle}
                disabled={isConnecting}
                activeOpacity={0.7}
              >
                {isConnecting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.actionButtonText}>🔓 Disconnect</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Not Connected</Text>
                <Text style={styles.cardSubtitle}>
                  Connect Google account for automatic backup
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.actionButton, styles.connectButton]}
                onPress={handleConnectGoogle}
                disabled={isConnecting}
                activeOpacity={0.7}
              >
                {isConnecting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.actionButtonText}>🔗 Connect Google Account</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Backup Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📦 Backup</Text>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Manual Backup</Text>
              <Text style={styles.cardSubtitle}>
                {googleAccount
                  ? "Create backup file and it will automatically upload to Google Drive"
                  : "Connect Google account for backup"}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.actionButton, styles.backupButton]}
              onPress={handleManualBackup}
              disabled={isBackingUp || transactions.length === 0}
              activeOpacity={0.7}
            >
              {isBackingUp ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.actionButtonText}>📤 Create Backup</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Last Backup</Text>
              <Text style={styles.cardSubtitle}>{formatDate(lastBackup)}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Backup Interval</Text>
              <Text style={styles.cardSubtitle}>
                Automatic backup every {backupInterval} days
              </Text>
            </View>
            <View style={styles.intervalButtons}>
              <TouchableOpacity
                style={[
                  styles.intervalButton,
                  backupInterval === 1 && styles.intervalButtonActive,
                ]}
                onPress={() => handleIntervalChange(1)}
              >
                <Text
                  style={[
                    styles.intervalButtonText,
                    backupInterval === 1 && styles.intervalButtonTextActive,
                  ]}
                >
                  Daily
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.intervalButton,
                  backupInterval === 7 && styles.intervalButtonActive,
                ]}
                onPress={() => handleIntervalChange(7)}
              >
                <Text
                  style={[
                    styles.intervalButtonText,
                    backupInterval === 7 && styles.intervalButtonTextActive,
                  ]}
                >
                  Weekly
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.intervalButton,
                  backupInterval === 30 && styles.intervalButtonActive,
                ]}
                onPress={() => handleIntervalChange(30)}
              >
                <Text
                  style={[
                    styles.intervalButtonText,
                    backupInterval === 30 && styles.intervalButtonTextActive,
                  ]}
                >
                  Monthly
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Restore Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔄 Restore</Text>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Restore from Backup</Text>
              <Text style={styles.cardSubtitle}>
                Restore data from previously saved backup file
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.actionButton, styles.restoreButton]}
              onPress={handleRestore}
              disabled={isRestoring}
              activeOpacity={0.7}
            >
              {isRestoring ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.actionButtonText}>📥 Restore Backup</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.section}>
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>ℹ️ How to Backup</Text>
            <Text style={styles.infoText}>
              1. Click &quot;Create Backup&quot; button{"\n"}
              2. Backup file will be created{"\n"}
              3. File will automatically upload to Google Drive{"\n"}
              4. Access your backup from Google Drive app{"\n"}
              5. Automatic backup will run every {backupInterval} days
            </Text>
          </View>
        </View>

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
    marginBottom: 12,
    letterSpacing: -0.3,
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
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
  },
  actionButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  backupButton: {
    backgroundColor: "#6366F1",
  },
  restoreButton: {
    backgroundColor: "#10B981",
  },
  connectButton: {
    backgroundColor: "#6366F1",
  },
  disconnectButton: {
    backgroundColor: "#EF4444",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  intervalButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  intervalButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  intervalButtonActive: {
    backgroundColor: "#6366F1",
    borderColor: "#6366F1",
  },
  intervalButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
  },
  intervalButtonTextActive: {
    color: "#FFFFFF",
  },
  infoCard: {
    backgroundColor: "#F0F9FF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E40AF",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: "#1E40AF",
    lineHeight: 20,
  },
  bottomSpacing: {
    height: 90,
  },
})
