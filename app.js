"use client"

import React from "react"
import ReactDOM from "react-dom/client"

const { useState, useEffect } = React

function MoneyTracker() {
  const [transactions, setTransactions] = useState([])
  const [activeTab, setActiveTab] = useState("expense")

  // Form states
  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("Food")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5))

  const expenseCategories = [
    { name: "Food", emoji: "🍔" },
    { name: "Transport", emoji: "🚗" },
    { name: "Entertainment", emoji: "🎬" },
    { name: "Utilities", emoji: "💡" },
    { name: "Shopping", emoji: "🛍️" },
    { name: "Health", emoji: "⚕️" },
    { name: "Other", emoji: "📌" },
  ]

  const incomeCategories = [
    { name: "Salary", emoji: "💼" },
    { name: "Freelance", emoji: "💻" },
    { name: "Investment", emoji: "📈" },
    { name: "Bonus", emoji: "🎁" },
    { name: "Other", emoji: "📌" },
  ]

  const categories = activeTab === "expense" ? expenseCategories : incomeCategories

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("moneyTrackerData")
    if (saved) {
      try {
        setTransactions(JSON.parse(saved))
      } catch (e) {
        console.error("Error loading data:", e)
      }
    }
  }, [])

  // Save to localStorage whenever transactions change
  useEffect(() => {
    localStorage.setItem("moneyTrackerData", JSON.stringify(transactions))
  }, [transactions])

  // Add transaction
  const addTransaction = () => {
    if (!title.trim() || !amount || Number.parseFloat(amount) <= 0) {
      alert("❌ Please fill in all fields correctly!")
      return
    }

    const newTransaction = {
      id: Date.now(),
      type: activeTab,
      title: title.trim(),
      amount: Number.parseFloat(amount),
      category: selectedCategory,
      date: date,
      time: time,
      timestamp: new Date().toLocaleString(),
    }

    setTransactions([newTransaction, ...transactions])

    // Reset form
    setTitle("")
    setAmount("")
    setSelectedCategory(activeTab === "expense" ? "Food" : "Salary")
    setDate(new Date().toISOString().split("T")[0])
    setTime(new Date().toTimeString().slice(0, 5))

    alert("✅ Transaction added successfully!")
  }

  // Delete transaction
  const deleteTransaction = (id) => {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      setTransactions(transactions.filter((t) => t.id !== id))
    }
  }

  // Calculate totals
  const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0)

  const totalExpense = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpense

  // Get display transactions
  const displayTransactions = transactions.filter((t) => t.type === activeTab)

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <h1>💰 Money Tracker</h1>
        <p>Track your income and expenses smartly</p>
      </div>

      {/* Summary */}
      <div className="summary-container">
        <div className="summary-card income">
          <div className="summary-label">💵 Total Income</div>
          <div className="summary-amount">₹{totalIncome.toFixed(2)}</div>
        </div>
        <div className="summary-card expense">
          <div className="summary-label">💸 Total Expense</div>
          <div className="summary-amount">₹{totalExpense.toFixed(2)}</div>
        </div>
      </div>

      {/* Balance Card */}
      <div className="balance-card">
        <div className="balance-label">Net Balance</div>
        <div
          className="balance-amount"
          style={{
            color: balance >= 0 ? "#10b981" : "#ff6b6b",
          }}
        >
          ₹{balance.toFixed(2)}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "expense" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("expense")
            setSelectedCategory("Food")
          }}
        >
          💸 Expense
        </button>
        <button
          className={`tab-btn ${activeTab === "income" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("income")
            setSelectedCategory("Salary")
          }}
        >
          💵 Income
        </button>
      </div>

      {/* Form */}
      <div className="form-card">
        <h2>{activeTab === "expense" ? "➕ Add Expense" : "➕ Add Income"}</h2>

        <div className="form-group">
          <label>Description</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={activeTab === "expense" ? "e.g., Grocery Shopping" : "e.g., Monthly Salary"}
          />
        </div>

        <div className="form-group">
          <label>Amount (₹)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            min="0"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>📅 Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="form-group">
            <label>⏰ Time</label>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>

        <div className="form-group">
          <label>Category</label>
          <div className="category-pills">
            {categories.map((cat) => (
              <button
                key={cat.name}
                className={`category-pill ${selectedCategory === cat.name ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat.name)}
                type="button"
              >
                {cat.emoji} {cat.name}
              </button>
            ))}
          </div>
        </div>

        <button className="btn" onClick={addTransaction}>
          {activeTab === "expense" ? "➕ Add Expense" : "➕ Add Income"}
        </button>
      </div>

      {/* Transactions List */}
      <div className="transactions-card">
        <h2>{activeTab === "expense" ? "📊 Recent Expenses" : "📊 Recent Income"}</h2>

        {displayTransactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <p>No {activeTab}s yet. Add one to get started!</p>
          </div>
        ) : (
          displayTransactions.map((transaction) => (
            <div key={transaction.id} className="transaction-item">
              <div className="transaction-info">
                <div className="transaction-title">{transaction.title}</div>
                <div className="transaction-meta">
                  <span>🏷️ {transaction.category}</span>
                  <span>📅 {transaction.date}</span>
                  <span>⏰ {transaction.time}</span>
                </div>
              </div>
              <div className={`transaction-amount ${transaction.type}`}>
                {transaction.type === "income" ? "+" : "-"}₹{transaction.amount.toFixed(2)}
              </div>
              <button className="btn-delete" onClick={() => deleteTransaction(transaction.id)}>
                🗑️ Delete
              </button>
            </div>
          ))
        )}
      </div>

      <div style={{ height: "30px" }}></div>
    </div>
  )
}

// Render App
const root = ReactDOM.createRoot(document.getElementById("root"))
root.render(<MoneyTracker />)
