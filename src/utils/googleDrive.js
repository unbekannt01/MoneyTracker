import * as FileSystem from "expo-file-system"
import { getGoogleAccount, refreshGoogleToken } from "./googleAuth"

const GOOGLE_DRIVE_UPLOAD_URL = "https://www.googleapis.com/upload/drive/v3/files"
const GOOGLE_DRIVE_API_URL = "https://www.googleapis.com/drive/v3"

/**
 * Google Drive में file upload करता है
 */
export async function uploadToGoogleDrive(fileUri, fileName, mimeType = "application/json") {
  try {
    const account = await getGoogleAccount()
    if (!account || !account.accessToken) {
      throw new Error("Google account not connected")
    }

    const accessToken = await refreshGoogleToken()
    if (!accessToken) {
      throw new Error("Failed to get access token")
    }

    // Read file content
    const fileContent = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
    })

    // Create file metadata
    const metadata = {
      name: fileName,
      mimeType: mimeType,
    }

    // Create boundary for multipart
    const boundary = "----WebKitFormBoundary" + Math.random().toString(36).substring(2, 15)
    
    // Create multipart body
    const bodyParts = [
      `--${boundary}`,
      "Content-Type: application/json",
      "",
      JSON.stringify(metadata),
      `--${boundary}`,
      `Content-Type: ${mimeType}`,
      "Content-Transfer-Encoding: base64",
      "",
      fileContent,
      `--${boundary}--`,
    ]
    
    const bodyString = bodyParts.join("\r\n")
    
    // Upload file to Google Drive
    const uploadResponse = await fetch(`${GOOGLE_DRIVE_UPLOAD_URL}?uploadType=multipart`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body: bodyString,
    })

    if (!uploadResponse.ok) {
      const errorData = await uploadResponse.text()
      throw new Error(`Google Drive upload failed: ${errorData}`)
    }

    const result = await uploadResponse.json()

    return {
      success: true,
      fileId: result.id,
      fileName: result.name,
      webViewLink: result.webViewLink,
    }
  } catch (error) {
    console.error("Error uploading to Google Drive:", error)
    throw error
  }
}


/**
 * Google Drive से backup files list करता है
 */
export async function listBackupFiles() {
  try {
    const account = await getGoogleAccount()
    if (!account || !account.accessToken) {
      throw new Error("Google account not connected")
    }

    const accessToken = await refreshGoogleToken()
    if (!accessToken) {
      throw new Error("Failed to get access token")
    }

    const response = await fetch(
      `${GOOGLE_DRIVE_API_URL}/files?q=name contains 'MoneyTracker_Backup'&orderBy=createdTime desc`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    )

    if (!response.ok) {
      throw new Error("Failed to list backup files")
    }

    const result = await response.json()
    return result.files || []
  } catch (error) {
    console.error("Error listing backup files:", error)
    throw error
  }
}

/**
 * Google Drive से backup file download करता है
 */
export async function downloadBackupFile(fileId) {
  try {
    const account = await getGoogleAccount()
    if (!account || !account.accessToken) {
      throw new Error("Google account not connected")
    }

    const accessToken = await refreshGoogleToken()
    if (!accessToken) {
      throw new Error("Failed to get access token")
    }

    const response = await fetch(`${GOOGLE_DRIVE_API_URL}/files/${fileId}?alt=media`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error("Failed to download backup file")
    }

    const fileContent = await response.text()
    return JSON.parse(fileContent)
  } catch (error) {
    console.error("Error downloading backup file:", error)
    throw error
  }
}
