import AsyncStorage from "@react-native-async-storage/async-storage"

const STORAGE_KEY = "MONEY_TRACKER_TRANSACTIONS"

export const saveTransactions = async (transactions) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
  } catch (error) {
    console.error("Error saving transactions:", error)
  }
}

export const loadTransactions = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error("Error loading transactions:", error)
    return []
  }
}
