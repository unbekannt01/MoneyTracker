import * as FileSystem from "expo-file-system"
import AsyncStorage from "@react-native-async-storage/async-storage"
import * as Sharing from "expo-sharing"
import * as DocumentPicker from "expo-document-picker"
import { uploadToGoogleDrive } from "./googleDrive"
import { isGoogleAccountConnected } from "./googleAuth"

const STORAGE_KEY = "MONEY_TRACKER_TRANSACTIONS"
const BACKUP_STORAGE_KEY = "MONEY_TRACKER_LAST_BACKUP"
const BACKUP_INTERVAL_KEY = "MONEY_TRACKER_BACKUP_INTERVAL"

/**
 * Google Drive backup के लिए utility functions
 * Note: Expo में direct Google Drive API integration complex है,
 * इसलिए हम JSON file generate करके user को manually upload करने का option देते हैं
 * या automatic backup के लिए scheduled task use करते हैं
 */

/**
 * Transactions को JSON file में save करता है
 */
export async function createBackupFile(transactions) {
  try {
    const backupData = {
      version: "1.0",
      exportDate: new Date().toISOString(),
      totalTransactions: transactions.length,
      transactions: transactions,
    }

    const fileName = `MoneyTracker_Backup_${new Date().toISOString().split("T")[0]}_${Date.now()}.json`
    const fileUri = `${FileSystem.documentDirectory}${fileName}`

    await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(backupData, null, 2), {
      encoding: FileSystem.EncodingType.UTF8,
    })

    return { fileUri, fileName }
  } catch (error) {
    console.error("Error creating backup file:", error)
    throw error
  }
}

/**
 * Backup file को share करता है (user manually Google Drive में upload कर सकता है)
 */
export async function shareBackupFile(transactions) {
  try {
    const { fileUri } = await createBackupFile(transactions)

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: "application/json",
        dialogTitle: "Backup Money Tracker Data",
        UTI: "public.json",
      })
    } else {
      alert("Sharing is not available on this device")
    }

    return fileUri
  } catch (error) {
    console.error("Error sharing backup file:", error)
    throw error
  }
}

/**
 * Last backup date save करता है
 */
export async function saveLastBackupDate() {
  try {
    const now = new Date().toISOString()
    await AsyncStorage.setItem(BACKUP_STORAGE_KEY, now)
    return now
  } catch (error) {
    console.error("Error saving last backup date:", error)
    throw error
  }
}

/**
 * Last backup date retrieve करता है
 */
export async function getLastBackupDate() {
  try {
    const date = await AsyncStorage.getItem(BACKUP_STORAGE_KEY)
    return date ? new Date(date) : null
  } catch (error) {
    console.error("Error getting last backup date:", error)
    return null
  }
}

/**
 * Check करता है कि backup की जरूरत है या नहीं
 */
export async function shouldBackup(intervalDays = 7) {
  try {
    const lastBackup = await getLastBackupDate()
    if (!lastBackup) return true

    const now = new Date()
    const diffTime = Math.abs(now - lastBackup)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    return diffDays >= intervalDays
  } catch (error) {
    console.error("Error checking backup status:", error)
    return true
  }
}

/**
 * Automatic backup perform करता है (weekly/daily)
 */
export async function performAutomaticBackup(transactions, intervalDays = 7) {
  try {
    const needsBackup = await shouldBackup(intervalDays)
    if (!needsBackup) {
      console.log("Backup not needed yet")
      return { success: false, message: "Backup not needed yet" }
    }

    const isConnected = await isGoogleAccountConnected()
    if (!isConnected) {
      console.log("Google account not connected, skipping automatic backup")
      return { success: false, message: "Google account not connected" }
    }

    const { fileUri, fileName } = await createBackupFile(transactions)

    // Upload to Google Drive
    try {
      const uploadResult = await uploadToGoogleDrive(fileUri, fileName, "application/json")
      await saveLastBackupDate()

      return {
        success: true,
        message: "Backup uploaded to Google Drive successfully",
        fileUri,
        fileName,
        driveFileId: uploadResult.fileId,
      }
    } catch (uploadError) {
      console.error("Google Drive upload error:", uploadError)
      // Still save backup date even if upload fails
      await saveLastBackupDate()
      return {
        success: false,
        message: "Backup created but failed to upload to Google Drive: " + uploadError.message,
        fileUri,
        fileName,
      }
    }
  } catch (error) {
    console.error("Error performing automatic backup:", error)
    return { success: false, message: error.message }
  }
}

/**
 * Manual backup with Google Drive upload
 */
export async function performManualBackup(transactions) {
  try {
    const isConnected = await isGoogleAccountConnected()
    if (!isConnected) {
      throw new Error("Google account not connected. Please connect your Google account first.")
    }

    const { fileUri, fileName } = await createBackupFile(transactions)

    // Upload to Google Drive
    const uploadResult = await uploadToGoogleDrive(fileUri, fileName, "application/json")
    await saveLastBackupDate()

    return {
      success: true,
      message: "Backup uploaded to Google Drive successfully",
      fileUri,
      fileName,
      driveFileId: uploadResult.fileId,
      webViewLink: uploadResult.webViewLink,
    }
  } catch (error) {
    console.error("Error performing manual backup:", error)
    throw error
  }
}

/**
 * Backup file से restore करता है
 */
export async function restoreFromBackup() {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: "application/json",
      copyToCacheDirectory: true,
    })

    if (result.canceled) {
      return { success: false, message: "Restore cancelled" }
    }

    const fileContent = await FileSystem.readAsStringAsync(result.assets[0].uri, {
      encoding: FileSystem.EncodingType.UTF8,
    })

    const backupData = JSON.parse(fileContent)

    if (!backupData.transactions || !Array.isArray(backupData.transactions)) {
      throw new Error("Invalid backup file format")
    }

    // Transactions को restore करें
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(backupData.transactions))

    return {
      success: true,
      message: "Data restored successfully",
      transactions: backupData.transactions,
      backupInfo: {
        exportDate: backupData.exportDate,
        totalTransactions: backupData.totalTransactions,
      },
    }
  } catch (error) {
    console.error("Error restoring from backup:", error)
    return { success: false, message: error.message }
  }
}

/**
 * Backup interval save करता है (days में)
 */
export async function setBackupInterval(days) {
  try {
    await AsyncStorage.setItem(BACKUP_INTERVAL_KEY, days.toString())
  } catch (error) {
    console.error("Error setting backup interval:", error)
  }
}

/**
 * Backup interval retrieve करता है
 */
export async function getBackupInterval() {
  try {
    const interval = await AsyncStorage.getItem(BACKUP_INTERVAL_KEY)
    return interval ? parseInt(interval, 10) : 7 // Default 7 days
  } catch (error) {
    console.error("Error getting backup interval:", error)
    return 7
  }
}
