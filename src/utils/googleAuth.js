import AsyncStorage from "@react-native-async-storage/async-storage"
import * as AuthSession from "expo-auth-session"
import * as WebBrowser from "expo-web-browser"

// WebBrowser को properly dismiss करने के लिए
WebBrowser.maybeCompleteAuthSession()

// Note: User को अपना Google Client ID add करना होगा
// Google Cloud Console में जाकर OAuth 2.0 Client ID create करें
const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID
const GOOGLE_ACCOUNT_STORAGE_KEY = "MONEY_TRACKER_GOOGLE_ACCOUNT"
const GOOGLE_TOKEN_STORAGE_KEY = "MONEY_TRACKER_GOOGLE_TOKEN"
const GOOGLE_REFRESH_TOKEN_STORAGE_KEY = "MONEY_TRACKER_GOOGLE_REFRESH_TOKEN"

/**
 * Google OAuth configuration
 */
const discovery = {
  authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
  tokenEndpoint: "https://www.googleapis.com/oauth2/v4/token",
  revocationEndpoint: "https://oauth2.googleapis.com/revoke",
}

/**
 * Google account connect करता है
 */
export async function connectGoogleAccount() {
  try {
    if (GOOGLE_CLIENT_ID === "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com") {
      return {
        success: false,
        message:
          "Please configure Google Client ID in src/utils/googleAuth.js\n\nGoogle Cloud Console में जाकर OAuth 2.0 Client ID create करें और GOOGLE_CLIENT_ID update करें।",
      }
    }

    const redirectUri = AuthSession.makeRedirectUri({
      useProxy: true,
    })

    // Authorization Code flow is more secure and doesn't have PKCE issues with Google
    const request = new AuthSession.AuthRequest({
      clientId: GOOGLE_CLIENT_ID,
      scopes: [
        "https://www.googleapis.com/auth/drive.file",
        "https://www.googleapis.com/auth/userinfo.email",
        "https://www.googleapis.com/auth/userinfo.profile",
      ],
      responseType: AuthSession.ResponseType.Code,
      redirectUri,
    })

    const result = await request.promptAsync(discovery, {
      useProxy: true,
    })

    if (result.type === "success") {
      const { code } = result.params

      // This is required with Authorization Code flow
      try {
        const tokenResponse = await fetch(discovery.tokenEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            grant_type: "authorization_code",
            code: code,
            redirect_uri: redirectUri,
            client_id: GOOGLE_CLIENT_ID,
          }).toString(),
        })

        if (!tokenResponse.ok) {
          const errorData = await tokenResponse.json()
          throw new Error(errorData.error_description || "Failed to exchange code for token")
        }

        const tokenData = await tokenResponse.json()
        const access_token = tokenData.access_token

        // Get user info using access token
        let userEmail = "Unknown"
        let userName = "Google User"

        try {
          const userInfoResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
            headers: {
              Authorization: `Bearer ${access_token}`,
            },
          })
          if (userInfoResponse.ok) {
            const userInfo = await userInfoResponse.json()
            userEmail = userInfo.email || userEmail
            userName = userInfo.name || userName
          }
        } catch (error) {
          console.error("Error fetching user info:", error)
        }

        // Store account info
        const accountInfo = {
          email: userEmail,
          name: userName,
          accessToken: access_token,
          connectedAt: new Date().toISOString(),
        }

        await AsyncStorage.setItem(GOOGLE_ACCOUNT_STORAGE_KEY, JSON.stringify(accountInfo))
        await AsyncStorage.setItem(GOOGLE_TOKEN_STORAGE_KEY, access_token)

        return {
          success: true,
          account: accountInfo,
          accessToken: access_token,
        }
      } catch (tokenError) {
        console.error("Error exchanging code for token:", tokenError)
        return {
          success: false,
          message: tokenError.message || "Failed to exchange authorization code",
        }
      }
    } else {
      return {
        success: false,
        message: result.type === "cancel" ? "Google account connection cancelled" : "Failed to connect",
      }
    }
  } catch (error) {
    console.error("Error connecting Google account:", error)
    return {
      success: false,
      message: error.message || "Failed to connect Google account",
    }
  }
}

/**
 * Google account disconnect करता है
 */
export async function disconnectGoogleAccount() {
  try {
    await AsyncStorage.removeItem(GOOGLE_ACCOUNT_STORAGE_KEY)
    await AsyncStorage.removeItem(GOOGLE_TOKEN_STORAGE_KEY)
    return { success: true }
  } catch (error) {
    console.error("Error disconnecting Google account:", error)
    return { success: false, message: error.message }
  }
}

/**
 * Connected Google account info retrieve करता है
 */
export async function getGoogleAccount() {
  try {
    const accountData = await AsyncStorage.getItem(GOOGLE_ACCOUNT_STORAGE_KEY)
    if (!accountData) return null

    const account = JSON.parse(accountData)
    const token = await AsyncStorage.getItem(GOOGLE_TOKEN_STORAGE_KEY)

    return {
      ...account,
      accessToken: token,
    }
  } catch (error) {
    console.error("Error getting Google account:", error)
    return null
  }
}

/**
 * Check करता है कि Google account connected है या नहीं
 */
export async function isGoogleAccountConnected() {
  const account = await getGoogleAccount()
  return account !== null && account.accessToken !== null
}

/**
 * Google account token refresh करता है (if needed)
 */
export async function refreshGoogleToken() {
  // For now, we'll use the stored token
  // In production, implement proper token refresh logic
  const account = await getGoogleAccount()
  return account?.accessToken || null
}
