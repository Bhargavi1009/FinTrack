import React, { useMemo, useState, useEffect } from "react";
import {
  LayoutDashboard, ArrowLeftRight, Wallet, ChartNoAxesCombined,
  Settings, CircleHelp, Plus, Search, Download, ArrowDownLeft,
  ArrowUpRight, Utensils, Car, House, ShoppingBag, HeartPulse,
  GraduationCap, MoreHorizontal, Pencil, Trash2, X, Landmark,
  Banknote, Smartphone, Menu, CalendarDays, Target, CheckCircle2
} from "lucide-react";

import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, PieChart, Pie, Cell
} from "recharts";

const seedAccounts = [];
const seedTx = [];

const categories = [
  "Food", "Bills", "Transport", "Shopping", "Health",
  "Education", "Entertainment", "Other expense"
];

const colors = [
  "#6257e8", "#25b7a6", "#ffa94d", "#ee7596",
  "#6e9cf4", "#a68be8", "#ef9b71", "#91a0b8"
];

const money = n =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(n) || 0);

const today = new Date().toISOString().slice(0, 10);

const read = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

function App() {
  const [accounts, setAccounts] = useState(() =>
    read("fintrack_accounts", seedAccounts)
  );

  const [transactions, setTransactions] = useState(() =>
    read("fintrack_transactions", seedTx)
  );

  const [payments, setPayments] = useState(() =>
    read("fintrack_payments", [])
  );

  const [goal, setGoal] = useState(() =>
    read("fintrack_goal", {
      name: "My savings goal",
      target: 10000,
      saved: 0
    })
  );

  const [page, setPage] = useState("Overview");
  const [showTx, setShowTx] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [period, setPeriod] = useState("This month");
  const [mobileNav, setMobileNav] = useState(false);
  const [profileImage, setProfileImage] = useState(
  () => localStorage.getItem("bhargaviProfileImage") || ""
);

const handleProfileChange = (event) => {
  const file = event.target.files[0];

  if (file && file.type.startsWith("image/")) {
    const reader = new FileReader();

    reader.onload = () => {
      setProfileImage(reader.result);
      localStorage.setItem("bhargaviProfileImage", reader.result);
    };

    reader.readAsDataURL(file);
  }
};
  useEffect(() => {
    localStorage.setItem("fintrack_accounts", JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem("fintrack_transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("fintrack_payments", JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem("fintrack_goal", JSON.stringify(goal));
  }, [goal]);

  const monthTx = useMemo(() => {
    const now = new Date();

    return transactions.filter(t => {
      const d = new Date(t.date + "T00:00:00");

      if (period === "All time") return true;

      if (period === "Last 6 months") {
        const from = new Date(
          now.getFullYear(),
          now.getMonth() - 5,
          1
        );
        return d >= from && d <= now;
      }

      return (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    });
  }, [transactions, period]);

  const totalIncome = monthTx
    .filter(t => t.kind === "income")
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalExpense = monthTx
    .filter(t => t.kind === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalBalance = accounts.reduce((sum, a) => {
    const accountTransactions = transactions.filter(
      t => t.account === a.id
    );

    return sum + Number(a.opening) +
      accountTransactions.reduce(
        (s, t) =>
          s + (t.kind === "income"
            ? Number(t.amount)
            : -Number(t.amount)),
        0
      );
  }, 0);

  const savingsRate = totalIncome
    ? Math.max(0, ((totalIncome - totalExpense) / totalIncome) * 100)
    : 0;

  const balanceFor = id => {
    const account = accounts.find(x => x.id === id);

    return account
      ? Number(account.opening) +
        transactions
          .filter(t => t.account === id)
          .reduce(
            (s, t) =>
              s + (t.kind === "income"
                ? Number(t.amount)
                : -Number(t.amount)),
            0
          )
      : 0;
  };

  const categoryData = categories
    .map((category, i) => ({
      name: category,
      value: monthTx
        .filter(t =>
          t.kind === "expense" && t.category === category
        )
        .reduce((s, t) => s + Number(t.amount), 0),
      color: colors[i]
    }))
    .filter(x => x.value > 0);

  const chartData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - 5 + i);

    const list = transactions.filter(t => {
      const td = new Date(t.date + "T00:00:00");

      return (
        td.getMonth() === d.getMonth() &&
        td.getFullYear() === d.getFullYear()
      );
    });

    return {
      month: d.toLocaleString("en", { month: "short" }),
      Income: list
        .filter(t => t.kind === "income")
        .reduce((s, t) => s + Number(t.amount), 0),
      Expenses: list
        .filter(t => t.kind === "expense")
        .reduce((s, t) => s + Number(t.amount), 0)
    };
  });

  const visibleTx = [...transactions]
    .filter(t =>
      (filter === "All" || t.kind === filter.toLowerCase()) &&
      (
        t.title + " " +
        t.category + " " +
        (accounts.find(a => a.id === t.account)?.name || "")
      ).toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const monthlyHistory = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - 11 + i);

    const list = transactions.filter(t => {
      const td = new Date(t.date + "T00:00:00");
      return (
        td.getMonth() === d.getMonth() &&
        td.getFullYear() === d.getFullYear()
      );
    });

    const income = list
      .filter(t => t.kind === "income")
      .reduce((s, t) => s + Number(t.amount), 0);

    const expenses = list
      .filter(t => t.kind === "expense")
      .reduce((s, t) => s + Number(t.amount), 0);

    return {
      month: d.toLocaleString("en-IN", {
        month: "long",
        year: "numeric"
      }),
      income,
      expenses,
      savings: income - expenses
    };
  });

  function saveTransaction(data) {
    if (editing) {
      setTransactions(old =>
        old.map(t =>
          t.id === editing.id
            ? { ...data, id: editing.id }
            : t
        )
      );
    } else {
      setTransactions(old => [
        { ...data, id: crypto.randomUUID() },
        ...old
      ]);
    }

    setShowTx(false);
    setEditing(null);
  }

  function deleteTransaction(id) {
    if (window.confirm("Delete this transaction?")) {
      setTransactions(old => old.filter(t => t.id !== id));
    }
  }

  function saveAccount(data) {
    setAccounts(old => [
      ...old,
      { ...data, id: crypto.randomUUID() }
    ]);
    setShowAccount(false);
  }

  const nav = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Transactions", icon: ArrowLeftRight },
    { name: "Accounts", icon: Wallet },
    { name: "Reports", icon: ChartNoAxesCombined }
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">F</span>
          <span>FinTrack</span>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {nav.map(item => (
            <button
              key={item.name}
              className={`nav-item ${page === item.name ? "active" : ""}`}
              onClick={() => {
                setPage(item.name);
                setMobileNav(false);
              }}
            >
              <item.icon size={19} />
              {item.name}
              {item.name === "Transactions" && (
                <span className="nav-count">{transactions.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="help-card">
          <span className="help-icon"><CircleHelp size={19} /></span>
          <b>Need a hand?</b>
          <p>
            Track your money with confidence. Start by adding your accounts
            and transactions.
          </p>
          <button onClick={() => setPage("Accounts")}>
            Manage accounts ↗
          </button>
        </div>

        <button
          className="nav-item settings"
          onClick={() =>
            alert("Your data is stored in this browser on this device. Export a backup regularly.")
          }
        >
          <Settings size={19} /> Settings
        </button>

        <div className="profile">
  <label className="avatar profile-upload">
    {profileImage ? (
      <img src={profileImage} alt="Bhargavi profile" />
    ) : (
      "B"
    )}

    <input
      type="file"
      accept="image/*"
      onChange={handleProfileChange}
      hidden
    />
  </label>

  <div>
    <b>Bhargavi</b>
    <small>Personal account</small>
  </div>

  <MoreHorizontal size={2} />
</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileNav(!mobileNav)}
          >
            <Menu />
          </button>

          <div>
            <div className="eyebrow">BHARGAVI'S PERSONAL FINANCE</div>
            <h1>{page}</h1>
          </div>

          <div className="top-actions">
            <span className="local-tag">Manual tracking</span>
            <button
              className="primary"
              onClick={() => {
                if (!accounts.length) {
                  setPage("Accounts");
                  setShowAccount(true);
                  return;
                }
                setEditing(null);
                setShowTx(true);
              }}
            >
              <Plus size={17} /> Add transaction
            </button>
          </div>
        </header>

        {page === "Overview" && (
          <Overview
            totalBalance={totalBalance}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            savingsRate={savingsRate}
            accounts={accounts}
            balanceFor={balanceFor}
            chartData={chartData}
            categoryData={categoryData}
            transactions={transactions}
            setPage={setPage}
            setShowTx={setShowTx}
            setEditing={setEditing}
            period={period}
            setPeriod={setPeriod}
            payments={payments}
            setPayments={setPayments}
            goal={goal}
            setGoal={setGoal}
          />
        )}

        {page === "Transactions" && (
          <section className="panel transaction-panel">
            <div className="panel-heading">
              <div>
                <h2>All transactions</h2>
                <p>Your income and expenses across every account</p>
              </div>
              <button
                className="primary"
                onClick={() => {
                  if (!accounts.length) {
                    setPage("Accounts");
                    setShowAccount(true);
                    return;
                  }
                  setEditing(null);
                  setShowTx(true);
                }}
              >
                <Plus size={16} /> Add transaction
              </button>
            </div>

            <div className="toolbar">
              <div className="search">
                <Search size={16} />
                <input
                  placeholder="Search transactions..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </div>

              <div className="tabs">
                {["All", "Income", "Expense"].map(x => (
                  <button
                    className={filter === x ? "selected" : ""}
                    onClick={() => setFilter(x)}
                    key={x}
                  >
                    {x}
                  </button>
                ))}
              </div>
            </div>

            <TransactionList
              transactions={visibleTx}
              accounts={accounts}
              onEdit={t => {
                setEditing(t);
                setShowTx(true);
              }}
              onDelete={deleteTransaction}
            />
          </section>
        )}

        {page === "Accounts" && (
          <>
            <div className="section-heading">
              <div>
                <h2>Your accounts</h2>
                <p>Track bank accounts, UPI wallets and cash separately.</p>
              </div>
              <button
                className="primary"
                onClick={() => setShowAccount(true)}
              >
                <Plus size={16} /> Add account
              </button>
            </div>

            <div className="account-grid">
              {accounts.map(a => (
                <div className="account-card" key={a.id}>
                  <div className="account-top">
                    <span
                      className="account-icon"
                      style={{
                        background: a.color + "18",
                        color: a.color
                      }}
                    >
                      {a.type === "Cash"
                        ? <Banknote />
                        : a.type === "UPI"
                          ? <Smartphone />
                          : <Landmark />}
                    </span>
                    <span className="account-type">{a.type}</span>
                  </div>

                  <h3>{a.name}</h3>
                  <div className="account-balance">
                    {money(balanceFor(a.id))}
                  </div>
                  <small>Current calculated balance</small>

                  <div className="account-foot">
                    <span>Opening balance: {money(a.opening)}</span>
                    <span>
                      {transactions.filter(t => t.account === a.id).length} entries
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {page === "Reports" && (
          <>
            <div className="section-heading">
              <div>
                <h2>Monthly financial history</h2>
                <p>Compare your income, expenses and savings month by month.</p>
              </div>
            </div>

            <div className="report-grid">
              <div className="panel chart-panel">
                <h2>Income vs. expenses</h2>
                <CashChart data={chartData} />
              </div>

              <div className="panel chart-panel">
                <h2>Expense categories</h2>
                <SpendChart data={categoryData} />
              </div>
            </div>

            <section className="panel" style={{ marginTop: 20 }}>
              <div className="panel-heading">
                <div>
                  <h2>Last 12 months</h2>
                  <p>Your recorded monthly financial activity</p>
                </div>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left"
                }}>
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Income</th>
                      <th>Expenses</th>
                      <th>Difference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyHistory.map(m => (
                      <tr key={m.month}>
                        <td>{m.month}</td>
                        <td style={{ color: "#159b83" }}>{money(m.income)}</td>
                        <td style={{ color: "#e47777" }}>{money(m.expenses)}</td>
                        <td style={{
                          color: m.savings >= 0 ? "#159b83" : "#e47777"
                        }}>
                          {money(m.savings)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <footer>
          FinTrack · Your data stays in this browser ·{" "}
          <button
            onClick={() => {
              const blob = new Blob(
                [JSON.stringify({
                  accounts,
                  transactions,
                  payments,
                  goal
                }, null, 2)],
                { type: "application/json" }
              );
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "fintrack-backup.json";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download data backup
          </button>
        </footer>
      </main>

      {showTx && (
        <TransactionModal
          accounts={accounts}
          initial={editing}
          onClose={() => {
            setShowTx(false);
            setEditing(null);
          }}
          onSave={saveTransaction}
        />
      )}

      {showAccount && (
        <AccountModal
          onClose={() => setShowAccount(false)}
          onSave={saveAccount}
        />
      )}
    </div>
  );
}

function Overview({
  totalBalance, totalIncome, totalExpense, savingsRate,
  accounts, balanceFor, chartData, categoryData, transactions,
  setPage, setShowTx, setEditing, period, setPeriod,
  payments, setPayments, goal, setGoal
}) {
  return (
    <>
      <div className="stats-grid">
        <Stat
          title="Total balance"
          value={money(totalBalance)}
          note="Across all accounts"
          icon={<Wallet />}
          tone="purple"
        />
        <Stat
          title="Total income"
          value={money(totalIncome)}
          note="This selected period"
          icon={<ArrowDownLeft />}
          tone="teal"
        />
        <Stat
          title="Total expenses"
          value={money(totalExpense)}
          note="This selected period"
          icon={<ArrowUpRight />}
          tone="coral"
        />
        <Stat
          title="Savings rate"
          value={`${savingsRate.toFixed(1)}%`}
          note="Income minus expenses"
          icon={<ChartNoAxesCombined />}
          tone="orange"
        />
      </div>

      {/* NEW DASHBOARD FEATURES */}
      <div className="feature-grid">

        {/* MY CARDS */}
        <section className="panel feature-panel">
          <div className="panel-heading">
            <div>
              <h2>My Cards</h2>
              <p>Your accounts at a glance</p>
            </div>
            <button className="text-btn" onClick={() => setPage("Accounts")}>
              View all ↗
            </button>
          </div>

          {accounts.length ? (
            <div className="my-cards-list">
              {accounts.slice(0, 3).map((a, i) => (
                <div
                  className={`my-card card-style-${i % 3}`}
                  key={a.id}
                >
                  <div className="my-card-top">
                    <span>{a.name}</span>
                    {a.type === "Cash"
                      ? <Banknote size={20} />
                      : a.type === "UPI"
                        ? <Smartphone size={20} />
                        : <Landmark size={20} />}
                  </div>
                  <small>{a.type} ACCOUNT</small>
                  <strong>{money(balanceFor(a.id))}</strong>
                  <div className="my-card-bottom">
                    <span>FinTrack</span>
                    <span>•••• ••••</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="feature-empty">
              <Wallet size={28} />
              <p>Add an account to see your cards here.</p>
              <button className="primary" onClick={() => setPage("Accounts")}>
                Add account
              </button>
            </div>
          )}
        </section>

        {/* SAVINGS TARGET */}
        <SavingsGoal goal={goal} setGoal={setGoal} />

        {/* NEXT PAYMENTS */}
        <PaymentTracker
          payments={payments}
          setPayments={setPayments}
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel cash-panel">
          <div className="panel-heading">
            <div>
              <h2>Cash flow</h2>
              <p>Income vs. expenses over time</p>
            </div>
            <select
              value={period}
              onChange={e => setPeriod(e.target.value)}
            >
              <option>This month</option>
              <option>Last 6 months</option>
              <option>All time</option>
            </select>
          </div>
          <CashChart data={chartData} />
        </section>

        <section className="panel spend-panel">
          <div className="panel-heading">
            <div>
              <h2>Spending breakdown</h2>
              <p>Where your money goes</p>
            </div>
          </div>
          <SpendChart data={categoryData} />
        </section>

        <section className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent transactions</h2>
              <p>Keep an eye on your latest activity</p>
            </div>
            <button className="text-btn" onClick={() => setPage("Transactions")}>
              View all ↗
            </button>
          </div>
          <TransactionList
            transactions={[...transactions]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 5)}
            accounts={accounts}
            onEdit={t => {
              setEditing(t);
              setShowTx(true);
            }}
            onDelete={() => {}}
          />
        </section>

        <section className="panel budget-panel">
          <div className="panel-heading">
            <div>
              <h2>Account balances</h2>
              <p>Available across your accounts</p>
            </div>
            <button className="text-btn" onClick={() => setPage("Accounts")}>
              View all ↗
            </button>
          </div>

          {accounts.map(a => (
            <div className="balance-row" key={a.id}>
              <span className="dot" style={{ background: a.color }} />
              <span>{a.name}</span>
              <b>{money(balanceFor(a.id))}</b>
            </div>
          ))}

          <div className="budget-note">
            <span>✦</span>
            <div>
              <b>Small steps add up!</b>
              <p>Record each transaction to keep your balance accurate.</p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function SavingsGoal({ goal, setGoal }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(goal.name);
  const [target, setTarget] = useState(String(goal.target));
  const [saved, setSaved] = useState(String(goal.saved));

  useEffect(() => {
    setName(goal.name);
    setTarget(String(goal.target));
    setSaved(String(goal.saved));
  }, [goal]);

  const percentage = Number(goal.target) > 0
    ? Math.min(100, (Number(goal.saved) / Number(goal.target)) * 100)
    : 0;

  function saveGoal(e) {
    e.preventDefault();

    setGoal({
      name: name.trim() || "My savings goal",
      target: Math.max(0, Number(target)),
      saved: Math.max(0, Number(saved))
    });

    setEditing(false);
  }

  return (
    <section className="panel feature-panel savings-goal-panel">
      <div className="panel-heading">
        <div>
          <h2><Target size={18} /> Savings Target</h2>
          <p>Keep track of your savings goal</p>
        </div>
        <button className="text-btn" onClick={() => setEditing(!editing)}>
          {editing ? "Cancel" : "Edit"}
        </button>
      </div>

      {editing ? (
        <form className="goal-form" onSubmit={saveGoal}>
          <label>
            Goal name
            <input value={name} onChange={e => setName(e.target.value)} />
          </label>
          <label>
            Target amount (₹)
            <input
              type="number"
              min="0"
              value={target}
              onChange={e => setTarget(e.target.value)}
            />
          </label>
          <label>
            Amount saved (₹)
            <input
              type="number"
              min="0"
              value={saved}
              onChange={e => setSaved(e.target.value)}
            />
          </label>
          <button className="primary" type="submit">Save goal</button>
        </form>
      ) : (
        <>
          <div className="goal-name">{goal.name}</div>
          <div className="goal-amount">{money(goal.saved)}</div>
          <div className="goal-target">
            Target: {money(goal.target)}
          </div>

          <div className="goal-progress">
            <div style={{ width: `${percentage}%` }} />
          </div>

          <div className="goal-footer">
            <b>{percentage.toFixed(0)}% completed</b>
            <span>{money(Math.max(0, goal.target - goal.saved))} to go</span>
          </div>
        </>
      )}
    </section>
  );
}

function PaymentTracker({ payments, setPayments }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);

  function addPayment(e) {
    e.preventDefault();

    if (!name.trim() || Number(amount) <= 0) return;

    setPayments(old => [
      ...old,
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        amount: Number(amount),
        date,
        paid: false
      }
    ]);

    setName("");
    setAmount("");
    setDate(today);
    setAdding(false);
  }

  function togglePaid(id) {
    setPayments(old =>
      old.map(p => p.id === id ? { ...p, paid: !p.paid } : p)
    );
  }

  function deletePayment(id) {
    setPayments(old => old.filter(p => p.id !== id));
  }

  const sorted = [...payments].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <section className="panel feature-panel payment-panel">
      <div className="panel-heading">
        <div>
          <h2><CalendarDays size={18} /> Next Payments</h2>
          <p>Keep track of upcoming payments</p>
        </div>
        <button className="text-btn" onClick={() => setAdding(!adding)}>
          {adding ? "Cancel" : "+ Add"}
        </button>
      </div>

      {adding && (
        <form className="payment-form" onSubmit={addPayment}>
          <input
            placeholder="Payment name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Amount ₹"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            required
          />
          <button className="primary" type="submit">Save payment</button>
        </form>
      )}

      <div className="payment-list">
        {sorted.length ? sorted.map(p => (
          <div className={`payment-item ${p.paid ? "is-paid" : ""}`} key={p.id}>
            <button
              className="payment-check"
              title={p.paid ? "Mark unpaid" : "Mark paid"}
              onClick={() => togglePaid(p.id)}
            >
              {p.paid
                ? <CheckCircle2 size={19} />
                : <span className="unchecked-circle" />}
            </button>

            <div className="payment-info">
              <b>{p.name}</b>
              <small>
                {new Date(p.date + "T00:00:00").toLocaleDateString(
                  "en-IN",
                  { day: "numeric", month: "short", year: "numeric" }
                )}
              </small>
            </div>

            <strong>{money(p.amount)}</strong>

            <button
              className="payment-delete"
              title="Delete payment"
              onClick={() => deletePayment(p.id)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )) : (
          <div className="feature-empty">
            <CalendarDays size={25} />
            <p>No payments added yet.</p>
          </div>
        )}
      </div>
    </section>
  );
}

function Stat({ title, value, note, icon, tone }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <span className={`stat-icon ${tone}`}>{icon}</span>
      </div>
      <strong>{value}</strong>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function CashChart({ data }) {
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={7}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#edf0f6"
          />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#9299ad", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#9299ad", fontSize: 11 }}
            tickFormatter={v =>
              v >= 1000
                ? `₹${(v / 1000).toFixed(1)}k`
                : `₹${v}`
            }
          />
          <Tooltip formatter={v => money(v)} />
          <Bar
            dataKey="Income"
            fill="#6257e8"
            radius={[7, 7, 0, 0]}
            maxBarSize={17}
          />
          <Bar
            dataKey="Expenses"
            fill="#b9b3fa"
            radius={[7, 7, 0, 0]}
            maxBarSize={17}
          />
        </BarChart>
      </ResponsiveContainer>
      <div className="legend">
        <span><i className="income-dot" />Income</span>
        <span><i className="expense-dot" />Expenses</span>
      </div>
    </div>
  );
}

function SpendChart({ data }) {
  const total = data.reduce((s, x) => s + x.value, 0);

  return (
    <>
      {data.length ? (
        <>
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="82%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {data.map(x => (
                    <Cell key={x.name} fill={x.color} />
                  ))}
                </Pie>
                <Tooltip formatter={v => money(v)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <b>{money(total)}</b>
              <small>Total spent</small>
            </div>
          </div>

          <div className="category-legend">
            {data.map(x => (
              <div key={x.name}>
                <span>
                  <i style={{ background: x.color }} />
                  {x.name}
                </span>
                <b>{money(x.value)}</b>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="empty-chart">
          Add an expense to see your spending breakdown.
        </div>
      )}
    </>
  );
}

function TransactionList({ transactions, accounts, onEdit, onDelete }) {
  const iconFor = c =>
    c === "Food" ? Utensils :
    c === "Transport" ? Car :
    c === "Bills" ? House :
    c === "Shopping" ? ShoppingBag :
    c === "Health" ? HeartPulse :
    c === "Education" ? GraduationCap :
    Wallet;

  return (
    <div className="tx-list">
      {transactions.length ? (
        transactions.map(t => {
          const Icon = iconFor(t.category);

          return (
            <div className="tx-row" key={t.id}>
              <span className={`tx-icon ${t.kind}`}>
                <Icon size={17} />
              </span>

              <div className="tx-main">
                <b>{t.title}</b>
                <small>
                  {t.category} ·{" "}
                  {accounts.find(a => a.id === t.account)?.name || "Account"}
                  {" · "}
                  {new Date(t.date + "T00:00:00").toLocaleDateString(
                    "en-IN",
                    { day: "numeric", month: "short" }
                  )}
                </small>
              </div>

              <strong className={t.kind}>
                {t.kind === "income" ? "+" : "−"}
                {money(t.amount)}
              </strong>

              <div className="tx-actions">
                <button title="Edit" onClick={() => onEdit(t)}>
                  <Pencil size={14} />
                </button>
                <button title="Delete" onClick={() => onDelete(t.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })
      ) : (
        <div className="empty">
          No transactions yet. Add your first income or expense.
        </div>
      )}
    </div>
  );
}

function TransactionModal({ accounts, initial, onClose, onSave }) {
  const [form, setForm] = useState(
    initial || {
      title: "",
      kind: "expense",
      amount: "",
      category: "Food",
      account: accounts[0]?.id || "",
      date: today,
      note: ""
    }
  );

  const set = (k, v) =>
    setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form
        className="modal"
        onSubmit={e => {
          e.preventDefault();
          if (Number(form.amount) > 0 && form.title.trim()) {
            onSave({ ...form, amount: Number(form.amount) });
          }
        }}
        onMouseDown={e => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <h2>{initial ? "Edit transaction" : "Add transaction"}</h2>
            <p>Enter the details exactly as they happened.</p>
          </div>
          <button type="button" className="close" onClick={onClose}>
            <X />
          </button>
        </div>

        <label>
          Transaction name
          <input
            required
            value={form.title}
            onChange={e => set("title", e.target.value)}
            placeholder="e.g. Grocery shopping"
          />
        </label>

        <div className="form-two">
          <label>
            Type
            <select
              value={form.kind}
              onChange={e => set("kind", e.target.value)}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </label>

          <label>
            Amount (₹ INR)
            <input
              required
              min="0.01"
              step="0.01"
              type="number"
              value={form.amount}
              onChange={e => set("amount", e.target.value)}
              placeholder="0.00"
            />
          </label>
        </div>

        <div className="form-two">
          <label>
            Category
            <select
              value={form.category}
              onChange={e => set("category", e.target.value)}
            >
              {(form.kind === "income"
                ? ["Salary", "Other income", "Refund", "Gift"]
                : categories
              ).map(c => <option key={c}>{c}</option>)}
            </select>
          </label>

          <label>
            Account
            <select
              required
              value={form.account}
              onChange={e => set("account", e.target.value)}
            >
              {accounts.map(a => (
                <option value={a.id} key={a.id}>{a.name}</option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Date
          <input
            required
            type="date"
            value={form.date}
            onChange={e => set("date", e.target.value)}
          />
        </label>

        <label>
          Note (optional)
          <input
            value={form.note || ""}
            onChange={e => set("note", e.target.value)}
            placeholder="Add a note"
          />
        </label>

        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" type="submit">
            Save transaction
          </button>
        </div>
      </form>
    </div>
  );
}

function AccountModal({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("Bank");
  const [opening, setOpening] = useState("0");

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form
        className="modal"
        onSubmit={e => {
          e.preventDefault();
          onSave({
            name: name.trim(),
            type,
            opening: Number(opening),
            color: colors[Math.floor(Math.random() * colors.length)]
          });
        }}
        onMouseDown={e => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <h2>Add account</h2>
            <p>Add a bank account, UPI wallet or cash balance.</p>
          </div>
          <button type="button" className="close" onClick={onClose}>
            <X />
          </button>
        </div>

        <label>
          Account name
          <input
            required
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Savings account"
          />
        </label>

        <label>
          Account type
          <select value={type} onChange={e => setType(e.target.value)}>
            <option>Bank</option>
            <option>UPI</option>
            <option>Cash</option>
            <option>Other</option>
          </select>
        </label>

        <label>
          Current opening balance (₹ INR)
          <input
            required
            type="number"
            step="0.01"
            min="0"
            value={opening}
            onChange={e => setOpening(e.target.value)}
          />
          <small>
            Enter the amount currently in this account before tracking
            new transactions.
          </small>
        </label>

        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" type="submit">
            Save account
          </button>
        </div>
      </form>
    </div>
  );
}

export default App;