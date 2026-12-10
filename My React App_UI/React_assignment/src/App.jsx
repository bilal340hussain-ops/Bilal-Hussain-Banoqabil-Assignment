import { useEffect, useMemo, useState } from "react";
import styles from "./App.module.css";

const iconPaths = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H18v16H6.5A2.5 2.5 0 0 1 4 17.5z" />
      <path d="M4 7h14M15 11h5v5h-5a2.5 2.5 0 0 1 0-5Z" />
    </>
  ),
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="m7 16 4-4 3 2 6-7" />
    </>
  ),
  tag: (
    <>
      <path d="M20 13 13 20l-9-9V4h7l9 9Z" />
      <circle cx="8.5" cy="8.5" r="1" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 4V2m8 10h2" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2H11V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 5 14H4.8v-2.5H5a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1L8 6.7l.1.1A1.7 1.7 0 0 0 10 7.1a1.7 1.7 0 0 0 1-1.6v-.2h2.5v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2V14h-.2a1.7 1.7 0 0 0-1.1 1Z" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.8 9a2.3 2.3 0 1 1 3.4 2c-.8.5-1.2 1-1.2 2M12 16.8v.2" />
    </>
  ),
  logout: (
    <>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  arrowUp: (
    <>
      <path d="M12 19V5m-5 5 5-5 5 5" />
    </>
  ),
  arrowDown: (
    <>
      <path d="M12 5v14m5-5-5 5-5-5" />
    </>
  ),
  dots: (
    <>
      <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  chevronDown: <path d="m7 10 5 5 5-5" />,
  cart: (
    <>
      <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L21 7H6" />
      <circle cx="10" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </>
  ),
  coffee: (
    <>
      <path d="M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" />
      <path d="M16 10h2a3 3 0 0 1 0 6h-3M7 4v1m4-1v1" />
    </>
  ),
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10M9 20v-6h6v6" />
    </>
  ),
  car: (
    <>
      <path d="m5 16-1 3m16-3 1 3M3 16l2-7h14l2 7v3H3Z" />
      <path d="M6 13h12M7 16h.01M17 16h.01" />
    </>
  ),
  salary: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M7 6V4h10v2M3 10h18M7 15h4" />
    </>
  ),
};

function Icon({ name, size = 18 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

function formatTransactionDate(value) {
  const date = new Date(`${value}T12:00:00`);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const initialTransactions = [
  {
    name: "Whole Foods Market",
    category: "Groceries",
    date: "Oct 24, 2026",
    amount: "-$86.40",
    icon: "cart",
    tone: "green",
  },
  {
    name: "Salary Deposit",
    category: "Income",
    date: "Oct 23, 2026",
    amount: "+$4,250.00",
    icon: "salary",
    tone: "blue",
    positive: true,
  },
  {
    name: "Blue Bottle Coffee",
    category: "Dining",
    date: "Oct 22, 2026",
    amount: "-$12.75",
    icon: "coffee",
    tone: "orange",
  },
  {
    name: "Apartment Rent",
    category: "Housing",
    date: "Oct 20, 2026",
    amount: "-$1,850.00",
    icon: "home",
    tone: "purple",
  },
  {
    name: "Metro Card Reload",
    category: "Transport",
    date: "Oct 19, 2026",
    amount: "-$45.00",
    icon: "car",
    tone: "blue",
  },
  {
    name: "Freelance Payment",
    category: "Income",
    date: "Oct 18, 2026",
    amount: "+$780.00",
    icon: "salary",
    tone: "green",
    positive: true,
  },
];

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("moneta-transactions");
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });
  const [search, setSearch] = useState("");
  const [activeNav, setActiveNav] = useState("Overview");
  const [month, setMonth] = useState("October 2026");
  const [period, setPeriod] = useState("Monthly");
  const [showMonthMenu, setShowMonthMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [openTransactionMenu, setOpenTransactionMenu] = useState(null);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem("moneta-transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return transactions;
    return transactions.filter((item) =>
      [item.name, item.category, item.date, item.amount]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [search, transactions]);

  const visibleTransactions = showAllTransactions
    ? filteredTransactions
    : filteredTransactions.slice(0, 4);

  const openAddModal = () => {
    setEditingTransaction(null);
    setShowTransactionModal(true);
  };

  const openEditModal = (transaction) => {
    setEditingTransaction(transaction);
    setOpenTransactionMenu(null);
    setShowTransactionModal(true);
  };

  const saveTransaction = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const rawAmount = Number(form.get("amount"));
    const type = form.get("type");
    const transaction = {
      name: form.get("name").trim(),
      category: form.get("category"),
      date: formatTransactionDate(form.get("date")),
      amount: `${type === "income" ? "+" : "-"}$${Math.abs(rawAmount).toFixed(2)}`,
      icon: type === "income" ? "salary" : "cart",
      tone: type === "income" ? "green" : "orange",
      positive: type === "income",
    };

    if (editingTransaction) {
      setTransactions((items) =>
        items.map((item) =>
          item.name === editingTransaction.name ? transaction : item,
        ),
      );
      setToast("Transaction updated");
    } else {
      setTransactions((items) => [transaction, ...items]);
      setToast("Transaction added");
    }
    setShowTransactionModal(false);
  };

  const deleteTransaction = (transaction) => {
    setTransactions((items) =>
      items.filter((item) => item.name !== transaction.name),
    );
    setOpenTransactionMenu(null);
    setToast("Transaction deleted");
  };

  const handleNav = (label) => {
    setActiveNav(label);
    setToast(`${label} selected`);
  };

  return (
    <div className={styles.appShell}>
      <aside className={styles.sidebar}>
        <a className={styles.brand} href="#" aria-label="Moneta home">
          <span className={styles.brandMark}>m</span>
          <span>moneta</span>
        </a>
        <nav className={styles.nav} aria-label="Main navigation">
          <button
            className={
              activeNav === "Overview"
                ? styles.navItemActive
                : styles.navItem
            }
            type="button"
            onClick={() => handleNav("Overview")}
          >
            <Icon name="grid" size={19} />
            Overview
          </button>
          <button
            className={
              activeNav === "Accounts" ? styles.navItemActive : styles.navItem
            }
            type="button"
            onClick={() => handleNav("Accounts")}
          >
            <Icon name="wallet" size={19} />
            Accounts
          </button>
          <button
            className={
              activeNav === "Transactions"
                ? styles.navItemActive
                : styles.navItem
            }
            type="button"
            onClick={() => handleNav("Transactions")}
          >
            <Icon name="chart" size={19} />
            Transactions
          </button>
          <button
            className={
              activeNav === "Categories"
                ? styles.navItemActive
                : styles.navItem
            }
            type="button"
            onClick={() => handleNav("Categories")}
          >
            <Icon name="tag" size={19} />
            Categories
          </button>
          <button
            className={
              activeNav === "Budgets" ? styles.navItemActive : styles.navItem
            }
            type="button"
            onClick={() => handleNav("Budgets")}
          >
            <Icon name="target" size={19} />
            Budgets
          </button>
        </nav>
        <div className={styles.sidebarBottom}>
          <button
            className={styles.navItem}
            type="button"
            onClick={() => setToast("Settings opened")}
          >
            <Icon name="settings" size={19} />
            Settings
          </button>
          <button
            className={styles.navItem}
            type="button"
            onClick={() => setToast("Support is ready to help")}
          >
            <Icon name="help" size={19} />
            Help & Support
          </button>
          <div className={styles.profile}>
            <div className={styles.profileAvatar}>BH</div>
            <div>
              <strong>Bilal Hussain</strong>
              <span>bilal@example.com</span>
            </div>
            <button
              type="button"
              aria-label="Log out"
              onClick={() => setToast("Signed out of this demo")}
            >
              <Icon name="logout" size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.header}>
          <label className={styles.search}>
            <Icon name="search" size={18} />
            <input
              aria-label="Search"
              placeholder="Search transactions..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <div className={styles.headerActions}>
            <div className={styles.headerMenu}>
              <button
                className={styles.monthButton}
                type="button"
                onClick={() => setShowMonthMenu((open) => !open)}
                aria-expanded={showMonthMenu}
              >
                <Icon name="calendar" size={16} />
                {month}
                <Icon name="chevronDown" size={15} />
              </button>
              {showMonthMenu && (
                <div className={styles.dropdown}>
                  {["September 2026", "October 2026", "November 2026"].map(
                    (option) => (
                      <button
                        type="button"
                        key={option}
                        onClick={() => {
                          setMonth(option);
                          setShowMonthMenu(false);
                          setToast(`Showing ${option}`);
                        }}
                      >
                        {option}
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>
            <div className={styles.headerMenu}>
              <button
                className={styles.iconButton}
                type="button"
                aria-label="Notifications"
                onClick={() => setShowNotifications((open) => !open)}
                aria-expanded={showNotifications}
              >
                <Icon name="bell" size={18} />
                <span />
              </button>
              {showNotifications && (
                <div className={`${styles.dropdown} ${styles.notificationMenu}`}>
                  <strong>Notifications</strong>
                  <p>Budget is 68% used this month.</p>
                  <p>Salary deposit was received.</p>
                </div>
              )}
            </div>
            <button
              className={styles.addButton}
              type="button"
              onClick={openAddModal}
            >
              <Icon name="plus" size={18} />
              Add transaction
            </button>
          </div>
        </header>

        <div className={styles.content}>
          <div className={styles.titleRow}>
            <div>
              <p>FINANCIAL OVERVIEW</p>
              <h1>
                {activeNav === "Overview"
                  ? "Good morning, Bilal"
                  : activeNav}
              </h1>
            </div>
          </div>

          <section className={styles.summaryGrid} aria-label="Account summary">
            <article className={styles.summaryCard}>
              <div className={styles.summaryTop}>
                <span>Net balance</span>
                <button type="button" aria-label="Net balance options">
                  <Icon name="dots" size={17} />
                </button>
              </div>
              <strong>$24,680.50</strong>
              <p className={styles.positive}>
                <span>
                  <Icon name="arrowUp" size={12} />
                </span>
                8.4% <em>from last month</em>
              </p>
            </article>
            <article className={styles.summaryCard}>
              <div className={styles.summaryTop}>
                <span>Income</span>
                <span className={`${styles.metricIcon} ${styles.metricGreen}`}>
                  <Icon name="arrowDown" size={15} />
                </span>
              </div>
              <strong>$6,420.00</strong>
              <p className={styles.positive}>
                <span>
                  <Icon name="arrowUp" size={12} />
                </span>
                12.2% <em>from last month</em>
              </p>
            </article>
            <article className={styles.summaryCard}>
              <div className={styles.summaryTop}>
                <span>Expenses</span>
                <span className={`${styles.metricIcon} ${styles.metricRed}`}>
                  <Icon name="arrowUp" size={15} />
                </span>
              </div>
              <strong>$3,284.20</strong>
              <p className={styles.negative}>
                <span>
                  <Icon name="arrowUp" size={12} />
                </span>
                3.1% <em>from last month</em>
              </p>
            </article>
          </section>

          <section className={styles.middleGrid}>
            <article className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <p>CASH FLOW</p>
                  <h2>Spending overview</h2>
                </div>
                <select
                  className={styles.periodSelect}
                  value={period}
                  onChange={(event) => setPeriod(event.target.value)}
                  aria-label="Chart period"
                >
                  <option>Monthly</option>
                  <option>Quarterly</option>
                  <option>Yearly</option>
                </select>
              </div>
              <div className={styles.chartLegend}>
                <span>
                  <i className={styles.legendIncome} />
                  Income
                </span>
                <span>
                  <i className={styles.legendExpense} />
                  Expenses
                </span>
              </div>
              <div className={styles.chart}>
                <div className={styles.yLabels}>
                  <span>$8k</span>
                  <span>$6k</span>
                  <span>$4k</span>
                  <span>$2k</span>
                  <span>$0</span>
                </div>
                <div className={styles.chartPlot}>
                  <div className={styles.gridLine} />
                  <div className={styles.gridLine} />
                  <div className={styles.gridLine} />
                  <div className={styles.gridLine} />
                  <div className={styles.gridLine} />
                  <svg
                    viewBox="0 0 620 180"
                    preserveAspectRatio="none"
                    aria-label="Income and expense chart"
                  >
                    <defs>
                      <linearGradient
                        id="incomeFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#8ab99b"
                          stopOpacity=".22"
                        />
                        <stop
                          offset="100%"
                          stopColor="#8ab99b"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 145 C55 132,70 118,110 122 S175 98,215 105 S285 82,325 92 S390 55,430 68 S500 40,620 50 L620 180 L0 180Z"
                      fill="url(#incomeFill)"
                    />
                    <path
                      d="M0 145 C55 132,70 118,110 122 S175 98,215 105 S285 82,325 92 S390 55,430 68 S500 40,620 50"
                      fill="none"
                      stroke="#79a88a"
                      strokeWidth="3"
                    />
                    <path
                      d="M0 156 C55 151,75 142,110 145 S175 130,215 138 S285 125,325 132 S390 116,430 124 S500 108,620 112"
                      fill="none"
                      stroke="#e5a66d"
                      strokeWidth="3"
                    />
                  </svg>
                  <div className={styles.xLabels}>
                    <span>May</span>
                    <span>Jun</span>
                    <span>Jul</span>
                    <span>Aug</span>
                    <span>Sep</span>
                    <span>Oct</span>
                  </div>
                </div>
              </div>
            </article>

            <article className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <p>BUDGET</p>
                  <h2>Monthly budget</h2>
                </div>
                <button
                  type="button"
                  aria-label="Budget options"
                  onClick={() => setToast("Budget settings opened")}
                >
                  <Icon name="dots" size={17} />
                </button>
              </div>
              <div className={styles.budgetRing}>
                <svg
                  viewBox="0 0 120 120"
                  aria-label="68 percent of budget used"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#edf0eb"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#7aa187"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray="205 302"
                    transform="rotate(-90 60 60)"
                  />
                </svg>
                <div>
                  <strong>$3,284</strong>
                  <span>of $4,800</span>
                </div>
              </div>
              <div className={styles.budgetDetails}>
                <div>
                  <span>
                    <i className={styles.spentDot} />
                    Spent
                  </span>
                  <strong>$3,284</strong>
                </div>
                <div>
                  <span>
                    <i className={styles.remainingDot} />
                    Remaining
                  </span>
                  <strong>$1,516</strong>
                </div>
              </div>
            </article>
          </section>

          <section className={styles.transactionsPanel}>
            <div className={styles.panelHeader}>
              <div>
                <p>ACTIVITY</p>
                <h2>Recent transactions</h2>
              </div>
              <button
                className={styles.viewAll}
                type="button"
                onClick={() => setShowAllTransactions((show) => !show)}
              >
                {showAllTransactions ? "Show less" : "View all"}
                <Icon name="arrowUp" size={14} />
              </button>
            </div>
            <div className={styles.transactionTable}>
              {visibleTransactions.map((item) => (
                <div className={styles.transactionRow} key={item.name}>
                  <div
                    className={`${styles.transactionIcon} ${styles[item.tone]}`}
                  >
                    <Icon name={item.icon} size={18} />
                  </div>
                  <div className={styles.transactionName}>
                    <strong>{item.name}</strong>
                    <span>{item.category}</span>
                  </div>
                  <span className={styles.transactionDate}>{item.date}</span>
                  <strong
                    className={
                      item.positive
                        ? styles.transactionPositive
                        : styles.transactionAmount
                    }
                  >
                    {item.amount}
                  </strong>
                  <div className={styles.rowMenu}>
                    <button
                      type="button"
                      aria-label={`More options for ${item.name}`}
                      onClick={() =>
                        setOpenTransactionMenu((open) =>
                          open === item.name ? null : item.name,
                        )
                      }
                    >
                      <Icon name="dots" size={17} />
                    </button>
                    {openTransactionMenu === item.name && (
                      <div className={styles.rowDropdown}>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTransaction(item)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {visibleTransactions.length === 0 && (
                <div className={styles.emptyState}>
                  No transactions match "{search}".
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
      {showTransactionModal && (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowTransactionModal(false);
            }
          }}
        >
          <form className={styles.modal} onSubmit={saveTransaction}>
            <div className={styles.modalHeader}>
              <div>
                <p>TRANSACTION</p>
                <h2>
                  {editingTransaction
                    ? "Edit transaction"
                    : "Add transaction"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowTransactionModal(false)}
              >
                ×
              </button>
            </div>
            <label>
              Name
              <input
                name="name"
                required
                defaultValue={editingTransaction?.name}
                placeholder="e.g. Grocery store"
              />
            </label>
            <div className={styles.formGrid}>
              <label>
                Amount
                <input
                  name="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  defaultValue={
                    editingTransaction
                      ? editingTransaction.amount.replace(/[^0-9.]/g, "")
                      : ""
                  }
                  placeholder="0.00"
                />
              </label>
              <label>
                Type
                <select
                  name="type"
                  defaultValue={
                    editingTransaction?.positive ? "income" : "expense"
                  }
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </label>
            </div>
            <div className={styles.formGrid}>
              <label>
                Category
                <select
                  name="category"
                  defaultValue={editingTransaction?.category ?? "Groceries"}
                >
                  <option>Groceries</option>
                  <option>Dining</option>
                  <option>Housing</option>
                  <option>Transport</option>
                  <option>Income</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                Date
                <input
                  name="date"
                  type="date"
                  required
                  defaultValue="2026-10-24"
                />
              </label>
            </div>
            <div className={styles.modalActions}>
              <button
                type="button"
                onClick={() => setShowTransactionModal(false)}
              >
                Cancel
              </button>
              <button type="submit">
                {editingTransaction ? "Save changes" : "Add transaction"}
              </button>
            </div>
          </form>
        </div>
      )}
      {toast && <div className={styles.toast}>{toast}</div>}
    </div>
  );
}

export default App;
