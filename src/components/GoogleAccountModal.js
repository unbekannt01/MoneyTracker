"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native"
import { connectGoogleAccount, getGoogleAccount, isGoogleAccountConnected } from "../utils/googleAuth"

export default function GoogleAccountModal({ visible, onClose, onConnected }) {
  const [isConnecting, setIsConnecting] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    checkGoogleAccount()
  }, [])

  const checkGoogleAccount = async () => {
    try {
      const connected = await isGoogleAccountConnected()
      if (connected) {
        onConnected?.()
        onClose()
      }
    } catch (error) {
      console.error("Error checking Google account:", error)
    } finally {
      setIsChecking(false)
    }
  }

  const handleConnect = async () => {
    try {
      setIsConnecting(true)
      const result = await connectGoogleAccount()

      if (result.success) {
        Alert.alert("Success", `Google account connected successfully!\nEmail: ${result.account.email}`)
        onConnected?.()
        onClose()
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

  const handleSkip = () => {
    Alert.alert(
      "Skip Google Account",
      "You can use the app without a Google account, but a Google account is required for automatic backup.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Skip",
          onPress: () => {
            onClose()
          },
        },
      ],
    )
  }

  if (isChecking) {
    return (
      <Modal visible={visible} transparent={true} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalContent}>
            <ActivityIndicator size="large" color="#6366F1" />
            <Text style={styles.checkingText}>Checking Google account...</Text>
          </View>
        </View>
      </Modal>
    )
  }

  return (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.icon}>🔐</Text>
              <Text style={styles.title}>Connect Google Account</Text>
              <Text style={styles.subtitle}>
                Connect your Google account for automatic backup. This will safely store your expense data in Google Drive.
              </Text>
            </View>

            <View style={styles.features}>
              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>✅</Text>
                <Text style={styles.featureText}>Automatic backup every week</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>✅</Text>
                <Text style={styles.featureText}>Data safely stored in Google Drive</Text>
              </View>
              <View style={styles.featureItem}>
                <Text style={styles.featureIcon}>✅</Text>
                <Text style={styles.featureText}>Restore backup anytime</Text>
              </View>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.button, styles.connectButton]}
                onPress={handleConnect}
                disabled={isConnecting}
                activeOpacity={0.7}
              >
                {isConnecting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>🔗 Connect Google Account</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.skipButton]}
                onPress={handleSkip}
                disabled={isConnecting}
                activeOpacity={0.7}
              >
                <Text style={[styles.buttonText, styles.skipButtonText]}>Skip for Now</Text>
              </TouchableOpacity>
            </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1F2937",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
  },
  features: {
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  featureText: {
    fontSize: 14,
    color: "#374151",
    flex: 1,
  },
  actions: {
    gap: 12,
  },
  button: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  connectButton: {
    backgroundColor: "#6366F1",
  },
  skipButton: {
    backgroundColor: "#F3F4F6",
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  skipButtonText: {
    color: "#6B7280",
  },
  checkingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
})
