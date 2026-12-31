# FinTrack — Personal Finance Dashboard

A React + Vite personal finance tracker for manually recording balances, income, and expenses across multiple accounts.

## Requirements
- Node.js (LTS)
- npm

## Run locally
1. Extract the project ZIP.
2. Open the `FinTrack` folder in VS Code.
3. Open a terminal in that folder and run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Features
- Add bank, UPI, cash, and other accounts with your own opening balances.
- Record income and expenses in Indian rupees (₹).
- View calculated balances, transaction history, and reports/charts.
- Edit or delete transactions.
- Data is stored in this browser's local storage; it is not synced to a bank or other devices.

## Balance calculation
`Current balance = Opening balance + recorded income − recorded expenses`

Use only figures you enter yourself. The project starts without demo account balances or sample transactions. Do not enter bank passwords, PINs, OTPs, or card security codes.
