// src/utils/pdfPassbook.js

import * as Print from "expo-print"
import * as Sharing from "expo-sharing"

/**
 * Bank-style Passbook PDF generate करता है
 */
export async function generatePassbookPDF(transactions) {
  try {
    if (!transactions || transactions.length === 0) {
      return {
        success: false,
        message: "कोई transactions नहीं हैं",
      }
    }

    // Calculate totals
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0)

    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0)

    const balance = totalIncome - totalExpense

    // Sort transactions by date (newest first)
    const sortedTransactions = [...transactions].sort((a, b) => {
      return new Date(b.dateTime) - new Date(a.dateTime)
    })

    // Generate HTML
    const html = generatePassbookHTML(
      sortedTransactions,
      totalIncome,
      totalExpense,
      balance
    )

    // Generate PDF
    const { uri } = await Print.printToFileAsync({ html })

    // Share PDF
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "💾 Money Tracker - Bank Passbook",
        UTI: "com.adobe.pdf",
      })

      return {
        success: true,
        message: "Passbook PDF generated successfully!",
        uri,
      }
    } else {
      return {
        success: false,
        message: "Sharing not available",
      }
    }
  } catch (error) {
    console.error("Error generating PDF:", error)
    return {
      success: false,
      message: error.message || "Failed to generate PDF",
    }
  }
}

/**
 * Passbook HTML generate करता है (Bank style)
 */
function generatePassbookHTML(transactions, totalIncome, totalExpense, balance) {
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  let runningBalance = 0

  const transactionRows = transactions
    .map((t) => {
      // Calculate running balance
      if (t.type === "income") {
        runningBalance += t.amount
      } else {
        runningBalance -= t.amount
      }

      const dateTime = t.dateTime.split(" ")
      const date = dateTime[0]
      const time = dateTime[1] || ""

      const transactionType = t.type === "income" ? "Credit" : "Debit"
      const symbol = t.type === "income" ? "+" : "-"
      const amountColor = t.type === "income" ? "#10b981" : "#ef4444"

      // Description row (if exists)
      const descriptionRow = t.description ? `
        <tr style="background: #f9fafb; border-bottom: 1px solid #ddd;">
          <td colspan="7" style="padding: 8px; font-size: 10px; color: #666; font-style: italic;">
            📝 Note: ${t.description}
          </td>
        </tr>
      ` : ""

      return `
        <tr style="border-bottom: 1px solid #ddd; height: 40px;">
          <td style="padding: 8px; font-size: 11px; text-align: center; border-right: 1px solid #ddd;">
            ${date}
          </td>
          <td style="padding: 8px; font-size: 11px; text-align: center; border-right: 1px solid #ddd;">
            ${time}
          </td>
          <td style="padding: 8px; font-size: 11px; text-align: left; border-right: 1px solid #ddd;">
            ${t.category}
          </td>
          <td style="padding: 8px; font-size: 11px; text-align: left; border-right: 1px solid #ddd;">
            ${t.description || "-"}
          </td>
          <td style="padding: 8px; font-size: 11px; text-align: right; border-right: 1px solid #ddd; color: ${amountColor}; font-weight: bold;">
            ${transactionType}
          </td>
          <td style="padding: 8px; font-size: 11px; text-align: right; border-right: 1px solid #ddd; color: ${amountColor}; font-weight: bold;">
            ${symbol}₹${t.amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
          </td>
          <td style="padding: 8px; font-size: 11px; text-align: right; color: #6366f1; font-weight: bold;">
            ₹${runningBalance.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
          </td>
        </tr>
        ${descriptionRow}
      `
    })
    .join("")

  const balanceColor = balance >= 0 ? "#10b981" : "#ef4444"

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Money Tracker - Passbook</title>
        <style>
          * {
            margin: 0;
            padding: 0;
          }
          
          body {
            font-family: 'Times New Roman', serif;
            background: white;
            padding: 20px;
            color: #333;
          }
          
          .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
          }
          
          .header {
            text-align: center;
            border-bottom: 3px solid #1f2937;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 5px;
          }
          
          .header .subtitle {
            font-size: 12px;
            color: #6b7280;
          }
          
          .account-info {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            margin-bottom: 20px;
            padding: 12px;
            background: #f3f4f6;
            border-radius: 8px;
          }
          
          .info-item {
            font-size: 11px;
          }
          
          .info-label {
            color: #6b7280;
            font-weight: bold;
          }
          
          .info-value {
            color: #1f2937;
            font-weight: bold;
            margin-top: 3px;
          }
          
          .summary {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
            margin-bottom: 20px;
          }
          
          .summary-box {
            border: 2px solid #e5e7eb;
            padding: 12px;
            text-align: center;
            border-radius: 8px;
          }
          
          .summary-label {
            font-size: 10px;
            color: #6b7280;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          
          .summary-amount {
            font-size: 16px;
            font-weight: bold;
            margin-top: 5px;
          }
          
          .income-box {
            border-color: #10b981;
            background: #ecfdf5;
          }
          
          .income-box .summary-amount {
            color: #10b981;
          }
          
          .expense-box {
            border-color: #ef4444;
            background: #fef2f2;
          }
          
          .expense-box .summary-amount {
            color: #ef4444;
          }
          
          .balance-box {
            border-color: #6366f1;
            background: #eef2ff;
          }
          
          .balance-box .summary-amount {
            color: #6366f1;
          }
          
          .transactions-section {
            margin-bottom: 20px;
          }
          
          .section-title {
            font-size: 12px;
            font-weight: bold;
            color: #1f2937;
            border-bottom: 2px solid #1f2937;
            padding-bottom: 8px;
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          
          thead tr {
            background: #1f2937;
            color: white;
          }
          
          th {
            padding: 10px;
            text-align: left;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border-right: 1px solid #333;
          }
          
          th:last-child {
            border-right: none;
          }
          
          .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #e5e7eb;
            font-size: 10px;
            color: #6b7280;
            text-align: center;
            line-height: 1.6;
          }
          
          .statement-note {
            background: #fef3c7;
            border-left: 3px solid #f59e0b;
            padding: 10px;
            margin-bottom: 15px;
            font-size: 10px;
            color: #92400e;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header -->
          <div class="header">
            <h1>💰 MONEY TRACKER</h1>
            <div class="subtitle">Personal Finance Passbook Statement</div>
          </div>
          
          <!-- Account Info -->
          <div class="account-info">
            <div class="info-item">
              <div class="info-label">Statement Date</div>
              <div class="info-value">${today}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Total Transactions</div>
              <div class="info-value">${transactions.length}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Period</div>
              <div class="info-value">All Time</div>
            </div>
            <div class="info-item">
              <div class="info-label">Status</div>
              <div class="info-value">Active</div>
            </div>
          </div>
          
          <!-- Summary Boxes -->
          <div class="summary">
            <div class="summary-box income-box">
              <div class="summary-label">Total Income</div>
              <div class="summary-amount">
                ₹${totalIncome.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </div>
            </div>
            <div class="summary-box expense-box">
              <div class="summary-label">Total Expense</div>
              <div class="summary-amount">
                ₹${totalExpense.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </div>
            </div>
            <div class="summary-box balance-box">
              <div class="summary-label">Current Balance</div>
              <div class="summary-amount" style="color: ${balanceColor};">
                ₹${Math.abs(balance).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>
          
          <!-- Statement Note -->
          <div class="statement-note">
            ℹ️ This is your personal finance statement. It shows all your income and expenses with running balance.
          </div>
          
          <!-- Transactions Section -->
          <div class="transactions-section">
            <div class="section-title">📊 Transaction Statement</div>
            
            <table>
              <thead>
                <tr>
                  <th style="width: 10%;">DATE</th>
                  <th style="width: 8%;">TIME</th>
                  <th style="width: 12%;">CATEGORY</th>
                  <th style="width: 15%;">DESCRIPTION</th>
                  <th style="width: 10%;">TYPE</th>
                  <th style="width: 15%;">AMOUNT</th>
                  <th style="width: 20%;">RUNNING BALANCE</th>
                </tr>
              </thead>
              <tbody>
                ${transactionRows}
              </tbody>
            </table>
          </div>
          
          <!-- Footer -->
          <div class="footer">
            <p><strong>Generated by Money Tracker App</strong></p>
            <p>This is a computer-generated statement. No signature required.</p>
            <p>For more details, please refer to your Money Tracker mobile application.</p>
            <p style="margin-top: 10px; border-top: 1px solid #ddd; padding-top: 10px;">
              Generated on: ${today}
            </p>
          </div>
        </div>
      </body>
    </html>
  `
}