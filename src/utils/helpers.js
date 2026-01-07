export function getCategoryIcon(category) {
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

export function formatDate(dateString) {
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

export function getCurrentDateTime() {
  const now = new Date()
  const date = now.toISOString().split("T")[0]
  const time = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })
  return `${date} ${time}`
}

export function formatCurrency(amount) {
  return amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })
}
