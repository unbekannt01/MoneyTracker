import * as Print from "expo-print"
import * as Sharing from "expo-sharing"

/**
 * PDF में expenses export करने के लिए utility functions
 */

/**
 * Date range के अनुसार transactions filter करता है
 */
export function filterTransactionsByDateRange(transactions, startDate, endDate) {
  return transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.dateTime.split(" ")[0])
    const start = new Date(startDate)
    const end = new Date(endDate)
    end.setHours(23, 59, 59, 999) // End of day
    return transactionDate >= start && transactionDate <= end
  })
}

/**
 * Month-wise transactions filter करता है
 */
export function filterTransactionsByMonth(transactions, year, month) {
  return transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.dateTime.split(" ")[0])
    return transactionDate.getFullYear() === year && transactionDate.getMonth() === month
  })
}

/**
 * PDF HTML content generate करता है
 */
function generatePDFHTML(transactions, title, summary) {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)
  const balance = totalIncome - totalExpense

  const rows = transactions
    .map((transaction) => {
      const date = new Date(transaction.dateTime.split(" ")[0])
      const formattedDate = date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      const time = transaction.dateTime.split(" ")[1] || ""

      return `
        <tr style="border-bottom: 1px solid #E5E7EB;">
          <td style="padding: 10px; text-align: left;">${formattedDate}</td>
          <td style="padding: 10px; text-align: left;">${time}</td>
          <td style="padding: 10px; text-align: left;">${transaction.category}</td>
          <td style="padding: 10px; text-align: left;">${transaction.description || "-"}</td>
          <td style="padding: 10px; text-align: right; color: ${transaction.type === "income" ? "#10B981" : "#8B5CF6"}; font-weight: bold;">
            ${transaction.type === "income" ? "+" : "-"}₹${transaction.amount.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })}
          </td>
        </tr>
      `
    })
    .join("")

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            margin: 0;
            padding: 20px;
            color: #1F2937;
            background: #FFFFFF;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #6366F1;
          }
          .header h1 {
            color: #1F2937;
            margin: 0;
            font-size: 28px;
            font-weight: 900;
          }
          .header p {
            color: #6B7280;
            margin: 5px 0 0 0;
            font-size: 14px;
          }
          .summary {
            display: flex;
            justify-content: space-around;
            margin: 30px 0;
            padding: 20px;
            background: #F8F9FA;
            border-radius: 12px;
          }
          .summary-item {
            text-align: center;
          }
          .summary-label {
            font-size: 12px;
            color: #6B7280;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 5px;
          }
          .summary-amount {
            font-size: 20px;
            font-weight: 800;
            margin-top: 5px;
          }
          .income-amount {
            color: #10B981;
          }
          .expense-amount {
            color: #8B5CF6;
          }
          .balance-amount {
            color: ${balance >= 0 ? "#10B981" : "#8B5CF6"};
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            background: #FFFFFF;
          }
          thead {
            background: #6366F1;
            color: #FFFFFF;
          }
          th {
            padding: 12px;
            text-align: left;
            font-weight: 700;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          td {
            padding: 10px;
            font-size: 13px;
          }
          tbody tr:hover {
            background: #F8F9FA;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #E5E7EB;
            text-align: center;
            color: #6B7280;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>💰 Money Tracker</h1>
          <p>${title}</p>
          <p style="font-size: 12px; margin-top: 10px;">Generated on ${new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })}</p>
        </div>

        <div class="summary">
          <div class="summary-item">
            <div class="summary-label">Total Income</div>
            <div class="summary-amount income-amount">₹${totalIncome.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Total Expense</div>
            <div class="summary-amount expense-amount">₹${totalExpense.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">Net Balance</div>
            <div class="summary-amount balance-amount">₹${Math.abs(balance).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Category</th>
              <th>Description</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${rows || "<tr><td colspan='5' style='text-align: center; padding: 20px; color: #6B7280;'>No transactions found</td></tr>"}
          </tbody>
        </table>

        <div class="footer">
          <p>Total Transactions: ${transactions.length}</p>
          <p>This is an auto-generated report from Money Tracker App</p>
        </div>
      </body>
    </html>
  `
}

/**
 * PDF generate करके share करता है
 */
export async function exportToPDF(transactions, title = "Expense Report") {
  try {
    const html = generatePDFHTML(transactions, title, null)

    const { uri } = await Print.printToFileAsync({ html })
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Export Expense Report",
      })
    } else {
      alert("Sharing is not available on this device")
    }

    return uri
  } catch (error) {
    console.error("Error generating PDF:", error)
    throw error
  }
}

/**
 * Date range से PDF export करता है
 */
export async function exportDateRangeToPDF(transactions, startDate, endDate) {
  const filtered = filterTransactionsByDateRange(transactions, startDate, endDate)
  const start = new Date(startDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
  const end = new Date(endDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
  const title = `Expense Report: ${start} to ${end}`
  return await exportToPDF(filtered, title)
}

/**
 * Month-wise PDF export करता है
 */
export async function exportMonthToPDF(transactions, year, month) {
  const filtered = filterTransactionsByMonth(transactions, year, month)
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]
  const title = `Expense Report: ${monthNames[month]} ${year}`
  return await exportToPDF(filtered, title)
}
