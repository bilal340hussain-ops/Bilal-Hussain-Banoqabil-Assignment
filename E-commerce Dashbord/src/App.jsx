import React, { useEffect, useMemo, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  AlertCircle,
  BarChart3,
  Box,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  Edit3,
  Eye,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Trash2,
  Truck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getStorageData,
  removeStorageData,
  setStorageData,
  updateStorageData,
} from "./utils/storage";

const STORAGE = {
  auth: "commercehub_auth",
  users: "commercehub_users",
  vendors: "commercehub_vendors",
  buyers: "commercehub_buyers",
  products: "commercehub_products",
  categories: "commercehub_categories",
  shipping: "commercehub_shipping",
  orders: "commercehub_orders",
  cart: "commercehub_cart",
  wishlist: "commercehub_wishlist",
  transactions: "commercehub_transactions",
  reviews: "commercehub_reviews",
  settings: "commercehub_settings",
};

const seed = {
  users: [
    {
      id: "u1",
      name: "Admin User",
      email: "admin@commercehub.com",
      password: "admin123",
      role: "Admin",
    },
  ],
  vendors: [
    {
      id: "v1",
      name: "Urban Supply Co.",
      email: "sales@urbansupply.com",
      phone: "+1 555 100 200",
      businessName: "Urban Supply Co.",
      businessAddress: "45 Market Street, New York",
      status: "Active",
      category: "Electronics",
      address: "45 Market Street, New York",
      registrationDate: "2025-08-11",
    },
    {
      id: "v2",
      name: "Green Leaf Traders",
      email: "hello@greenleaf.com",
      phone: "+1 555 300 400",
      businessName: "Green Leaf Traders",
      businessAddress: "12 Garden Avenue, Austin",
      status: "Active",
      category: "Home & Living",
      address: "12 Garden Avenue, Austin",
      registrationDate: "2025-09-20",
    },
    {
      id: "v3",
      name: "Velvet Fashion",
      email: "team@velvet.com",
      phone: "+1 555 500 600",
      businessName: "Velvet Fashion",
      businessAddress: "88 Design Lane, Los Angeles",
      status: "Pending",
      category: "Fashion",
      address: "88 Design Lane, Los Angeles",
      registrationDate: "2026-01-08",
    },
  ],
  buyers: [
    {
      id: "b1",
      name: "Sophia Carter",
      email: "sophia@email.com",
      phone: "+1 555 222 111",
      status: "Active",
      address: "204 Oak Street, Seattle",
      registrationDate: "2025-10-03",
    },
    {
      id: "b2",
      name: "James Wilson",
      email: "james@email.com",
      phone: "+1 555 333 222",
      status: "Active",
      address: "71 Pine Avenue, Boston",
      registrationDate: "2025-11-14",
    },
  ],
  products: [
    {
      id: "p1",
      name: "Wireless Headphones",
      sku: "AUD-101",
      category: "Electronics",
      vendor: "Urban Supply Co.",
      price: 129,
      stock: 36,
      status: "Active",
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300",
      description: "Premium wireless over-ear headphones.",
      createdDate: "2026-01-12",
    },
    {
      id: "p2",
      name: "Classic Sneakers",
      sku: "FASH-208",
      category: "Fashion",
      vendor: "Velvet Fashion",
      price: 89,
      stock: 18,
      status: "Active",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300",
      description: "Comfortable everyday sneakers.",
      createdDate: "2026-02-05",
    },
    {
      id: "p3",
      name: "Smart Watch",
      sku: "ELEC-304",
      category: "Electronics",
      vendor: "Urban Supply Co.",
      price: 199,
      stock: 9,
      status: "Active",
      image:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300",
      description: "Feature-packed fitness smart watch.",
      createdDate: "2026-03-18",
    },
    {
      id: "p4",
      name: "Ceramic Table Lamp",
      sku: "HOME-410",
      category: "Home & Living",
      vendor: "Green Leaf Traders",
      price: 65,
      stock: 0,
      status: "Inactive",
      image:
        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300",
      description: "Minimal ceramic bedside lamp.",
      createdDate: "2026-04-02",
    },
  ],
  categories: [
    {
      id: "c1",
      name: "Electronics",
      count: 2,
      status: "Active",
      description: "Phones, audio, and smart devices.",
      image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=300",
    },
    {
      id: "c2",
      name: "Fashion",
      count: 1,
      status: "Active",
      description: "Apparel and accessories.",
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=300",
    },
    {
      id: "c3",
      name: "Home & Living",
      count: 1,
      status: "Active",
      description: "Furniture and everyday home products.",
      image: "https://images.unsplash.com/photo-1484101403633-562f891dcacd?w=300",
    },
  ],
  shipping: [
    {
      id: "s1",
      name: "Standard Delivery",
      description: "Reliable delivery for everyday orders.",
      charge: 5,
      days: "3-5 business days",
      status: "Active",
    },
    {
      id: "s2",
      name: "Express Delivery",
      description: "Fast delivery for time-sensitive orders.",
      charge: 12,
      days: "1-2 business days",
      status: "Active",
    },
  ],
  orders: [
    {
      id: "ORD-1001",
      buyer: "Sophia Carter",
      date: "2026-12-15",
      total: 218,
      status: "Delivered",
      items: 2,
      payment: "Card",
    },
    {
      id: "ORD-1002",
      buyer: "James Wilson",
      date: "2026-12-16",
      total: 89,
      status: "Processing",
      items: 1,
      payment: "PayPal",
    },
    {
      id: "ORD-1003",
      buyer: "Olivia Brown",
      date: "2026-12-17",
      total: 129,
      status: "Pending",
      items: 1,
      payment: "Card",
    },
  ],
  cart: ["p1", "p2"],
  wishlist: ["p3"],
  transactions: [
    {
      id: "TX-1001",
      orderId: "ORD-1001",
      customer: "Sophia Carter",
      method: "Card",
      amount: 218,
      date: "2026-12-15",
      status: "Completed",
    },
  ],
  reviews: [
    {
      id: "r1",
      product: "Wireless Headphones",
      buyer: "Sophia Carter",
      rating: 5,
      comment: "Excellent sound and battery life.",
      status: "Published",
    },
    {
      id: "r2",
      product: "Classic Sneakers",
      buyer: "James Wilson",
      rating: 4,
      comment: "Very comfortable, true to size.",
      status: "Published",
    },
  ],
  settings: {
    storeName: "CommerceHub",
    email: "admin@commercehub.com",
    currency: "USD",
    notifications: true,
    theme: "light",
  },
};

function read(key, fallback) {
  return getStorageData(key, fallback);
}
function write(key, value) {
  setStorageData(key, value);
}
function initStorage() {
  Object.entries(seed).forEach(([key, value]) => {
    if (!localStorage.getItem(STORAGE[key])) write(STORAGE[key], value);
  });
}
function useStore(key) {
  const [value, setValue] = useState(() => read(STORAGE[key], seed[key]));
  const update = (next) => {
    setValue(next);
    write(STORAGE[key], next);
  };
  return [value, update];
}

function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => read(STORAGE.auth, null));
  const login = (email, password) => {
    const users = read(STORAGE.users, seed.users);
    const user = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password,
    );
    if (!user) throw new Error("Invalid email or password.");
    const session = { name: user.name, email: user.email, role: user.role };
    setAuth(session);
    write(STORAGE.auth, session);
  };
  const signup = (data) => {
    const users = read(STORAGE.users, seed.users);
    if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase()))
      throw new Error("Email already registered.");
    const user = {
      id: `u${Date.now()}`,
      name: data.name,
      email: data.email,
      password: data.password,
      role: "Admin",
    };
    write(STORAGE.users, [...users, user]);
    const session = { name: user.name, email: user.email, role: user.role };
    setAuth(session);
    write(STORAGE.auth, session);
  };
  const thirdPartyLogin = () => {
    const session = {
      name: "Google Demo User",
      email: "demo@gmail.com",
      role: "Admin",
    };
    setAuth(session);
    write(STORAGE.auth, session);
  };
  const logout = () => {
    setAuth(null);
    removeStorageData(STORAGE.auth);
  };
  const updateProfile = (data) => {
    const users = read(STORAGE.users, seed.users);
    const nextUser = users.find(
      (user) => user.email.toLowerCase() === auth.email.toLowerCase(),
    );
    const session = {
      name: data.name,
      email: data.email,
      role: auth.role,
    };
    if (nextUser) {
      updateStorageData(
        STORAGE.users,
        (storedUsers) =>
          storedUsers.map((user) =>
          user.id === nextUser.id
            ? { ...user, name: data.name, email: data.email }
            : user,
          ),
        users,
      );
    }
    setAuth(session);
    write(STORAGE.auth, session);
  };
  const changePassword = ({ current, next }) => {
    const users = read(STORAGE.users, seed.users);
    const user = users.find(
      (item) => item.email.toLowerCase() === auth.email.toLowerCase(),
    );
    if (!user || user.password !== current)
      throw new Error("Current password is incorrect.");
    write(
      STORAGE.users,
      users.map((item) =>
        item.id === user.id ? { ...item, password: next } : item,
      ),
    );
  };
  return children({
    auth,
    login,
    signup,
    thirdPartyLogin,
    logout,
    updateProfile,
    changePassword,
  });
}

function ProtectedRoute({ auth, children }) {
  const location = useLocation();
  return auth ? (
    children
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}

function AuthPage({ type, authApi }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const signup = type === "signup";
  const submit = (e) => {
    e.preventDefault();
    setError("");
    if (!form.email.includes("@") || form.password.length < 6)
      return setError(
        "Enter a valid email and a password of at least 6 characters.",
      );
    if (signup && form.password !== form.confirm)
      return setError("Passwords do not match.");
    if (signup && form.name.trim().length < 2)
      return setError("Enter your full name.");
    try {
      signup ? authApi.signup(form) : authApi.login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <div className="auth-shell">
      <div className="auth-brand">
        <div className="brand-mark">
          <ShoppingBag />
        </div>
        <h1>
          Commerce<span>Hub</span>
        </h1>
        <p>
          Everything you need to manage your e-commerce business in one place.
        </p>
        <div className="auth-features">
          <span>
            <Check /> Real-time dashboard
          </span>
          <span>
            <Check /> Easy inventory management
          </span>
          <span>
            <Check /> LocalStorage demo authentication
          </span>
        </div>
      </div>
      <div className="auth-card">
        <h2>{signup ? "Create your account" : "Welcome back"}</h2>
        <p>
          {signup
            ? "Start managing your store today."
            : "Sign in to continue to your dashboard."}
        </p>
        {error && (
          <div className="alert">
            <AlertCircle />
            {error}
          </div>
        )}
        <form onSubmit={submit}>
          {signup && (
            <label>
              Full name
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="John Doe"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </label>
          {signup && (
            <label>
              Confirm password
              <input
                type="password"
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                placeholder="••••••••"
              />
            </label>
          )}
          <button className="primary-btn" type="submit">
            {signup ? "Create account" : "Sign in"} <ChevronRight />
          </button>
        </form>
        <div className="divider">
          <span>or continue with</span>
        </div>
        <button
          className="google-btn"
          onClick={() => {
            authApi.thirdPartyLogin();
            navigate("/dashboard");
          }}
        >
          <span>G</span> Google (demo)
        </button>
        <p className="auth-switch">
          {signup ? "Already have an account?" : "New to CommerceHub?"}{" "}
          <button onClick={() => navigate(signup ? "/login" : "/signup")}>
            {signup ? "Sign in" : "Create account"}
          </button>
        </p>
        {!signup && (
          <small className="demo-note">
            Demo: admin@commercehub.com / admin123
          </small>
        )}
      </div>
    </div>
  );
}

const navSections = [
  {
    label: "MAIN",
    links: [
      ["dashboard", LayoutDashboard, "Overview"],
      ["orders", ClipboardList, "Orders"],
      ["products", Package, "Products"],
      ["categories", Box, "Categories"],
    ],
  },
  {
    label: "MANAGEMENT",
    links: [
      ["vendors", Store, "Vendors"],
      ["buyers", Users, "Buyers"],
      ["shipping", Truck, "Shipping"],
    ],
  },
  {
    label: "SALES",
    links: [
      ["cart", ShoppingCart, "Cart"],
      ["wishlist", Heart, "Wishlist"],
      ["payments", CreditCard, "Payments"],
      ["reviews", Star, "Reviews"],
    ],
  },
];

function Layout({ auth, logout, children }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const current = location.pathname.split("/")[1] || "dashboard";
  const titles = {
    dashboard: "Dashboard",
    orders: "Orders",
    products: "Products",
    categories: "Categories",
    vendors: "Vendors",
    buyers: "Buyers",
    shipping: "Shipping Methods",
    cart: "Shopping Cart",
    wishlist: "Wishlist",
    payments: "Payments",
    reviews: "Reviews",
    settings: "Settings",
    checkout: "Checkout",
    profile: "Profile",
  };
  return (
    <div className="app-shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="side-brand">
          <div className="brand-mark">
            <ShoppingBag />
          </div>
          <strong>
            Commerce<span>Hub</span>
          </strong>
          <button onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <nav>
          {navSections.map((section) => (
            <div className="nav-section" key={section.label}>
              <small>{section.label}</small>
              {section.links.map(([path, Icon, label]) => (
                <button
                  className={current === path ? "active" : ""}
                  onClick={() => {
                    navigate(`/${path}`);
                    setOpen(false);
                  }}
                  key={path}
                >
                  <Icon />
                  {label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-bottom">
          <button onClick={() => navigate("/settings")}>
            <Settings />
            Settings
          </button>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <LogOut />
            Logout
          </button>
        </div>
      </aside>
      {open && <div className="overlay" onClick={() => setOpen(false)} />}
      <main>
        <header>
          <button className="menu-btn" onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <div>
            <h1>{titles[current]}</h1>
            <p>Welcome back, {auth.name}</p>
          </div>
          <div className="header-actions">
            <button className="notification">
              <AlertCircle />
            </button>
            <button className="avatar" onClick={() => navigate("/profile")}>
              {auth.name.charAt(0)}
            </button>
          </div>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}

function PageHead({ title, subtitle, action }) {
  return (
    <div className="page-head">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button onClick={onClose}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Empty({ text }) {
  return (
    <div className="empty">
      <Package />
      <p>{text}</p>
    </div>
  );
}
function Status({ value }) {
  return <span className={`status ${String(value).toLowerCase()}`}>{value}</span>;
}
function FormField({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Dashboard({ products, vendors, buyers, orders }) {
  const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const chartData = [
    { month: "Jan", revenue: 8200, orders: 38 },
    { month: "Feb", revenue: 10400, orders: 45 },
    { month: "Mar", revenue: 9300, orders: 42 },
    { month: "Apr", revenue: 12800, orders: 58 },
    { month: "May", revenue: 11900, orders: 53 },
    { month: "Jun", revenue: 15600, orders: 70 },
    { month: "Jul", revenue: 14200, orders: 64 },
  ];
  const stats = [
    ["Total Revenue", `$${revenue.toLocaleString()}`, "+12.5%", CircleDollarSign, "green"],
    ["Total Orders", orders.length, "+8.2%", ClipboardList, "blue"],
    ["Products", products.length, "+4.1%", Package, "purple"],
    ["Customers", buyers.length, "+10.3%", Users, "orange"],
    ["Vendors", vendors.length, "+5.4%", Store, "blue"],
  ];
  return (
    <>
      <PageHead
        title="Dashboard Overview"
        subtitle="Here is what is happening with your store today."
      />
      <div className="stat-grid">
        {stats.map(([label, value, change, Icon, color]) => (
          <div className="stat-card" key={label}>
            <div className={`icon-box ${color}`}>
              <Icon />
            </div>
            <div>
              <span>{label}</span>
              <strong>{value}</strong>
              <small>{change} from last month</small>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-title">
            <h3>Revenue Overview</h3>
            <select>
              <option>Last 7 days</option>
            </select>
          </div>
          <div className="recharts-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#4f46e5" fill="url(#revenueFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <div className="dashboard-grid dashboard-secondary">
          <section className="panel">
            <div className="panel-title"><h3>Recent Customers</h3></div>
            {buyers.slice(-4).reverse().map((buyer) => (
              <div className="order-row" key={buyer.id}>
                <div className="mini-icon"><UserRound /></div>
                <div><strong>{buyer.name}</strong><span>{buyer.email}</span></div>
                <Status value={buyer.status} />
              </div>
            ))}
          </section>
          <section className="panel">
            <div className="panel-title"><h3>Recent Activities</h3></div>
            {[
              ["New order received", "2 minutes ago"],
              ["Product stock updated", "18 minutes ago"],
              ["Vendor account approved", "1 hour ago"],
              ["Customer review published", "3 hours ago"],
            ].map(([activity, time]) => (
              <div className="order-row" key={activity}>
                <div className="mini-icon"><Check /></div>
                <div><strong>{activity}</strong><span>{time}</span></div>
              </div>
            ))}
          </section>
        </div>
        <section className="panel">
          <div className="panel-title">
            <h3>Recent Orders</h3>
          </div>
          {orders.slice(0, 4).map((o) => (
            <div className="order-row" key={o.id}>
              <div className="mini-icon">
                <ShoppingBag />
              </div>
              <div>
                <strong>{o.id}</strong>
                <span>{o.buyer}</span>
              </div>
              <b>${o.total}</b>
              <Status value={o.status} />
            </div>
          ))}
        </section>
      </div>
      <section className="panel analytics-panel">
        <div className="panel-title">
          <h3>Orders Analytics</h3>
        </div>
        <div className="recharts-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="panel">
        <div className="panel-title">
          <h3>Top Products</h3>
        </div>
        <div className="product-mini-grid">
          {products.slice(0, 4).map((p) => (
            <div className="product-mini" key={p.id}>
              <img src={p.image} alt="" />
              <div>
                <strong>{p.name}</strong>
                <span>{p.category}</span>
              </div>
              <b>${p.price}</b>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function CrudPage({
  title,
  subtitle,
  data,
  setData,
  fields,
  renderExtra,
  itemName,
}) {
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState("");
  const filtered = data.filter((x) =>
    Object.values(x).join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  const open = (item = null) => {
    setForm(
      item
        ? { ...item }
        : Object.fromEntries(
            fields.map((f) => [
              f.name,
              f.type === "select" ? f.options[0] : "",
            ]),
          ),
    );
    setError("");
    setModal(item ? "edit" : "add");
  };
  const submit = (e) => {
    e.preventDefault();
    for (const f of fields)
      if (f.required && !String(form[f.name] || "").trim())
        return setError(`${f.label} is required.`);
    if (fields.some((f) => f.type === "email") && !form.email?.includes("@"))
      return setError("Enter a valid email address.");
    const next =
      modal === "edit"
        ? data.map((x) => (x.id === form.id ? form : x))
        : [...data, { ...form, id: `${itemName}-${Date.now()}` }];
    setData(next);
    setModal(null);
  };
  const remove = (id) => {
    if (confirm("Delete this record?"))
      setData(data.filter((x) => x.id !== id));
  };
  return (
    <>
      <PageHead
        title={title}
        subtitle={subtitle}
        action={
          <button className="primary-btn" onClick={() => open()}>
            <Plus />
            Add {itemName}
          </button>
        }
      />
      <div className="toolbar">
        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}...`}
          />
        </div>
      </div>
      <div className="table-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                {fields
                  .filter((f) => !f.hidden)
                  .map((f) => (
                    <th key={f.name}>{f.label}</th>
                  ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  {fields
                    .filter((f) => !f.hidden)
                    .map((f) => (
                      <td key={f.name}>
                        {f.name === "status" ? (
                          <Status value={row[f.name]} />
                        ) : f.name === "image" ? (
                          <img
                            className="table-image"
                            src={row[f.name]}
                            alt=""
                          />
                        ) : f.type === "number" ? (
                          `$${row[f.name]}`
                        ) : f.type === "textarea" ? (
                          <textarea
                            value={form[f.name] || ""}
                            onChange={(e) =>
                              setForm({ ...form, [f.name]: e.target.value })
                            }
                            placeholder={f.placeholder}
                          />
                        ) : (
                          row[f.name]
                        )}
                      </td>
                    ))}
                  <td>
                    <div className="actions">
                      <button onClick={() => setViewing(row)} title="View">
                        <Eye />
                      </button>
                      <button onClick={() => open(row)} title="Edit">
                        <Edit3 />
                      </button>
                      <button
                        className="danger"
                        onClick={() => remove(row.id)}
                        title="Delete"
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && (
          <Empty text={`No ${title.toLowerCase()} found.`} />
        )}
      </div>
      {modal && (
        <Modal
          title={`${modal === "edit" ? "Edit" : "Add"} ${itemName}`}
          onClose={() => setModal(null)}
        >
          <form onSubmit={submit}>
            {error && (
              <div className="alert">
                <AlertCircle />
                {error}
              </div>
            )}
            <div className="form-grid">
              {fields.map((f) => (
                <FormField label={f.label} key={f.name}>
                  {f.type === "select" ? (
                    <select
                      value={form[f.name] || ""}
                      onChange={(e) =>
                        setForm({ ...form, [f.name]: e.target.value })
                      }
                    >
                      {f.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={f.type || "text"}
                      value={form[f.name] || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [f.name]:
                            f.type === "number"
                              ? Number(e.target.value)
                              : e.target.value,
                        })
                      }
                      placeholder={f.placeholder}
                    />
                  )}
                </FormField>
              ))}
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button className="primary-btn" type="submit">
                Save {itemName}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {viewing && (
        <Modal title={`${itemName} Details`} onClose={() => setViewing(null)}>
          <div className="details-grid">
            {fields
              .filter((f) => !f.hidden)
              .map((f) => (
                <div key={f.name}>
                  <span>{f.label}</span>
                  <b>{viewing[f.name]}</b>
                </div>
              ))}
          </div>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setViewing(null)}>
              Close
            </button>
            <button
              className="primary-btn"
              onClick={() => {
                setViewing(null);
                open(viewing);
              }}
            >
              <Edit3 />
              Edit {itemName}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Products({
  data,
  setData,
  categories,
  cart,
  setCart,
  wishlist,
  setWishlist,
}) {
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All"),
    [statusFilter, setStatusFilter] = useState("All"),
    [page, setPage] = useState(1);
  const [modal, setModal] = useState(null),
    [form, setForm] = useState({}),
    [viewing, setViewing] = useState(null);
  const filtered = data.filter(
    (p) =>
      (filter === "All" || p.category === filter) &&
      (statusFilter === "All" || p.status === statusFilter) &&
      Object.values(p).join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  const shown = filtered.slice((page - 1) * 4, page * 4);
  const open = (item = null) => {
    setForm(
      item
        ? { ...item }
        : {
            name: "",
            sku: "",
            category: categories[0]?.name || "",
            vendor: "",
            price: 0,
            stock: 0,
            status: "Active",
            image: "",
            description: "",
            createdDate: new Date().toISOString().slice(0, 10),
          },
    );
    setModal(item ? "edit" : "add");
  };
  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.sku || form.price < 0 || form.stock < 0) return;
    setData(
      modal === "edit"
        ? data.map((x) => (x.id === form.id ? form : x))
        : [...data, { ...form, id: `p${Date.now()}` }],
    );
    setModal(null);
  };
  return (
    <>
      <PageHead
        title="Products"
        subtitle="Manage your product catalog."
        action={
          <button className="primary-btn" onClick={() => open()}>
            <Plus />
            Add Product
          </button>
        }
      />
      <div className="toolbar">
        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
          />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          {categories.map((c) => (
            <option key={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option>All</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
      </div>
      <div className="product-grid">
        {shown.map((p) => (
          <article className="product-card" key={p.id}>
            <div className="product-image">
              <img
                src={
                  p.image ||
                  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300"
                }
                alt=""
              />
              <Status value={p.status} />
            </div>
            <div className="product-info">
              <small>{p.category}</small>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div>
                <strong>${p.price}</strong>
                <span>{p.stock} in stock</span>
              </div>
              <div className="card-actions">
                <button
                  onClick={() =>
                    setCart([
                      ...cart,
                      { id: p.id, quantity: 1 },
                    ])
                  }
                  disabled={cart.some((item) =>
                    typeof item === "string" ? item === p.id : item.id === p.id,
                  )}
                >
                  <ShoppingCart />
                  Cart
                </button>
                <button
                  onClick={() =>
                    setWishlist(
                      wishlist.includes(p.id)
                        ? wishlist
                        : [...wishlist, p.id],
                    )
                  }
                  disabled={wishlist.includes(p.id)}
                >
                  <Heart />
                  Save
                </button>
                <button onClick={() => setViewing(p)}>
                  <Eye />
                  View
                </button>
                <button onClick={() => open(p)}>
                  <Edit3 />
                  Edit
                </button>
                <button
                  className="danger"
                  onClick={() =>
                    confirm("Delete product?") &&
                    setData(data.filter((x) => x.id !== p.id))
                  }
                >
                  <Trash2 />
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!shown.length && <Empty text="No products found." />}
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          <ChevronLeft />
        </button>
        <span>
          Page {page} of {Math.max(1, Math.ceil(filtered.length / 4))}
        </span>
        <button
          disabled={page >= Math.ceil(filtered.length / 4)}
          onClick={() => setPage(page + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      {modal && (
        <Modal
          title={`${modal === "edit" ? "Edit" : "Add"} Product`}
          onClose={() => setModal(null)}
        >
          <form onSubmit={submit}>
            <div className="form-grid">
              {[
                ["name", "Name"],
                ["sku", "SKU"],
                ["price", "Price"],
                ["stock", "Stock"],
                ["image", "Image URL"],
              ].map(([n, l]) => (
                <FormField label={l} key={n}>
                  <input
                    type={n === "price" || n === "stock" ? "number" : "text"}
                    value={form[n] || ""}
                    onChange={(e) => setForm({ ...form, [n]: e.target.value })}
                  />
                </FormField>
              ))}
              <FormField label="Vendor">
                <input
                  value={form.vendor || ""}
                  onChange={(e) =>
                    setForm({ ...form, vendor: e.target.value })
                  }
                />
              </FormField>
              <FormField label="Created Date">
                <input
                  type="date"
                  value={form.createdDate || ""}
                  onChange={(e) =>
                    setForm({ ...form, createdDate: e.target.value })
                  }
                />
              </FormField>
              <FormField label="Category">
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  {categories.map((c) => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Status">
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </FormField>
              <FormField label="Description">
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </FormField>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button className="primary-btn">Save Product</button>
            </div>
          </form>
        </Modal>
      )}
      {viewing && (
        <Modal title="Product Details" onClose={() => setViewing(null)}>
          <div className="details-grid">
            {[
              ["Product ID", viewing.id],
              ["Name", viewing.name],
              ["SKU", viewing.sku],
              ["Category", viewing.category],
              ["Vendor", viewing.vendor],
              ["Price", `$${viewing.price}`],
              ["Stock", viewing.stock],
              ["Status", viewing.status],
              ["Created", viewing.createdDate],
              ["Description", viewing.description],
            ].map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <b>{value || "-"}</b>
              </div>
            ))}
          </div>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setViewing(null)}>
              Close
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Orders({ data, setData }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [viewing, setViewing] = useState(null);
  const filtered = data.filter(
    (o) =>
      (status === "All" || o.status === status) &&
      Object.values(o).join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  const updateStatus = (id, nextStatus) =>
    setData(data.map((o) => (o.id === id ? { ...o, status: nextStatus } : o)));
  return (
    <>
      <PageHead title="Orders" subtitle="Track and manage customer orders." />
      <div className="toolbar">
        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search orders..."
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>All</option>
          <option>Pending</option>
          <option>Processing</option>
          <option>Shipped</option>
          <option>Delivered</option>
          <option>Cancelled</option>
        </select>
      </div>
      <div className="table-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>{o.id}</strong>
                    </td>
                    <td>{o.buyer}</td>
                    <td>{o.date}</td>
                    <td>{o.items}</td>
                    <td>${o.total}</td>
                    <td>{o.payment}</td>
                    <td>
                      <select
                        className="status-select"
                        value={o.status}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                      >
                        {[
                          "Pending",
                          "Processing",
                          "Shipped",
                          "Delivered",
                          "Cancelled",
                        ].map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className="text-btn"
                        onClick={() => setViewing(o)}
                      >
                        <Eye />
                        View
                      </button>
                    </td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && <Empty text="No orders found." />}
        {viewing && (
          <Modal title={`Order ${viewing.id}`} onClose={() => setViewing(null)}>
            <div className="details-grid">
              <div><span>Customer</span><b>{viewing.buyer}</b></div>
              <div><span>Date</span><b>{viewing.date}</b></div>
              <div><span>Payment</span><b>{viewing.payment}</b></div>
              <div><span>Shipping</span><b>{viewing.shippingMethod || "Standard Delivery"}</b></div>
              <div><span>Address</span><b>{viewing.shippingAddress || "-"}</b></div>
              <div><span>Total</span><b>${viewing.total}</b></div>
            </div>
            {viewing.products?.length > 0 && (
              <div className="order-products">
                {viewing.products.map((item) => (
                  <div key={item.id}>
                    <span>{item.name} x {item.quantity}</span>
                    <b>${item.price * item.quantity}</b>
                  </div>
                ))}
              </div>
            )}
            <div className="modal-actions">
              <button className="secondary-btn" onClick={() => setViewing(null)}>
                Close
              </button>
            </div>
          </Modal>
        )}
      </div>
    </>
  );
}
function Cart({ cart, setCart, products, navigate }) {
  const normalized = cart.map((item) =>
    typeof item === "string" ? { id: item, quantity: 1 } : item,
  );
  const items = normalized
    .map((item) => {
      const product = products.find((p) => p.id === item.id);
      return product ? { ...product, quantity: item.quantity || 1 } : null;
    })
    .filter(Boolean);
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const updateQuantity = (id, quantity) =>
    setCart(
      normalized
        .map((item) => (item.id === id ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0),
    );
  const remove = (id) =>
    setCart(normalized.filter((item) => item.id !== id));
  return (
    <>
      <PageHead
        title="Shopping Cart"
        subtitle={`${items.length} items in your cart`}
      />
      <div className="checkout-layout">
        <section className="panel">
          {items.length ? (
            items.map((p) => (
              <div className="cart-item" key={p.id}>
                <img src={p.image} alt="" />
                <div>
                  <h3>{p.name}</h3>
                  <span>{p.category}</span>
                  <strong>${p.price}</strong>
                </div>
                <div className="quantity-control">
                  <button onClick={() => updateQuantity(p.id, p.quantity - 1)}>
                    -
                  </button>
                  <span>{p.quantity}</span>
                  <button onClick={() => updateQuantity(p.id, p.quantity + 1)}>
                    +
                  </button>
                </div>
                <button onClick={() => remove(p.id)}>
                  <Trash2 />
                </button>
              </div>
            ))
          ) : (
            <Empty text="Your cart is empty." />
          )}
        </section>
        <aside className="summary">
          <h3>Order Summary</h3>
          <div>
            <span>Subtotal</span>
            <b>${total}</b>
          </div>
          <div>
            <span>Shipping</span>
            <b>$5</b>
          </div>
          <hr />
          <div>
            <span>Total</span>
            <b>${total + 5}</b>
          </div>
          <button
            className="primary-btn"
            disabled={!items.length}
            onClick={() => navigate("/checkout")}
          >
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </>
  );
}
function Checkout({
  cart,
  products,
  navigate,
  orders,
  setOrders,
  transactions,
  setTransactions,
  setCart,
  shippingMethods,
}) {
  const [done, setDone] = useState(false);
  const [shippingMethod, setShippingMethod] = useState(
    shippingMethods.find((method) => method.status === "Active")?.id ||
      shippingMethods[0]?.id ||
      "",
  );
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const cartItems = cart
    .map((item) => {
      const id = typeof item === "string" ? item : item.id;
      const quantity = typeof item === "string" ? 1 : item.quantity || 1;
      const product = products.find((p) => p.id === id);
      return product ? { ...product, quantity } : null;
    })
    .filter(Boolean);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const selectedShipping =
    shippingMethods.find((method) => method.id === shippingMethod) ||
    shippingMethods[0];
  const shippingCharge = Number(selectedShipping?.charge || 0);
  const total = subtotal + shippingCharge;
  if (done)
    return (
      <div className="success-card">
        <div>
          <Check />
        </div>
        <h2>Order placed successfully!</h2>
        <p>Your order is confirmed and will be shipped soon.</p>
        <button className="primary-btn" onClick={() => navigate("/orders")}>
          View Orders
        </button>
      </div>
    );
  return (
    <>
      <PageHead title="Checkout" subtitle="Complete your purchase securely." />
      <div className="checkout-layout">
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const orderId = `ORD-${Date.now()}`;
            const customer = form.get("customer") || "Guest Customer";
            const order = {
              id: orderId,
              buyer: customer,
              date: new Date().toISOString().slice(0, 10),
              total,
              status: "Pending",
              items: cartItems.reduce((sum, item) => sum + item.quantity, 0),
              payment: paymentMethod,
              products: cartItems,
              shippingAddress: form.get("address"),
              shippingMethod: selectedShipping?.name || "Standard Delivery",
            };
            setOrders([...orders, order]);
            setTransactions([
              ...transactions,
              {
                id: `TX-${Date.now()}`,
                orderId,
                customer,
                method: paymentMethod,
                amount: total,
                date: order.date,
                status: "Completed",
              },
            ]);
            setCart([]);
            setDone(true);
          }}
        >
          <h3>Shipping Information</h3>
          <div className="form-grid">
            <FormField label="Full Name">
              <input name="customer" required />
            </FormField>
            <FormField label="Email">
              <input type="email" required />
            </FormField>
            <FormField label="Address">
              <input name="address" required />
            </FormField>
            <FormField label="City">
              <input required />
            </FormField>
          </div>
          <h3>Payment Details</h3>
          <div className="form-grid">
            <FormField label="Shipping Method">
              <select
                value={shippingMethod}
                onChange={(event) => setShippingMethod(event.target.value)}
              >
                {shippingMethods
                  .filter((method) => method.status === "Active")
                  .map((method) => (
                    <option value={method.id} key={method.id}>
                      {method.name} (${method.charge})
                    </option>
                  ))}
              </select>
            </FormField>
            <FormField label="Payment Method">
              <select
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value)}
              >
                <option>Card</option>
                <option>PayPal</option>
                <option>Cash on Delivery</option>
              </select>
            </FormField>
          </div>
          <div className="form-grid">
            <FormField label="Card Number">
              <input required placeholder="0000 0000 0000 0000" />
            </FormField>
            <FormField label="Expiry">
              <input required placeholder="MM/YY" />
            </FormField>
          </div>
          <button className="primary-btn">Pay ${total}</button>
        </form>
        <aside className="summary">
          <h3>Payment Summary</h3>
          <div>
            <span>Products</span>
            <b>${subtotal}</b>
          </div>
          <div>
            <span>Shipping</span>
            <b>${shippingCharge}</b>
          </div>
          <hr />
          <div>
            <span>Total</span>
            <b>${total}</b>
          </div>
        </aside>
      </div>
    </>
  );
}
function Wishlist({ wishlist, setWishlist, products }) {
  const items = products.filter((p) => wishlist.includes(p.id));
  return (
    <>
      <PageHead title="Wishlist" subtitle="Products you have saved." />
      <div className="product-grid">
        {items.map((p) => (
          <article className="product-card" key={p.id}>
            <div className="product-image">
              <img src={p.image} alt="" />
              <button
                className="heart active"
                onClick={() => setWishlist(wishlist.filter((x) => x !== p.id))}
              >
                <Heart />
              </button>
            </div>
            <div className="product-info">
              <small>{p.category}</small>
              <h3>{p.name}</h3>
              <strong>${p.price}</strong>
            </div>
          </article>
        ))}
      </div>
      {!items.length && <Empty text="Your wishlist is empty." />}
    </>
  );
}
function Payments({ transactions }) {
  return (
    <>
      <PageHead
        title="Payments & Transactions"
        subtitle="Review payment activity."
      />
      <div className="stat-grid">
        <div className="stat-card">
          <div className="icon-box green">
            <CircleDollarSign />
          </div>
          <div>
            <span>Total Collected</span>
            <strong>
              $
              {transactions.reduce((sum, item) => sum + Number(item.amount || 0), 0)}
            </strong>
          </div>
        </div>
        <div className="stat-card">
          <div className="icon-box blue">
            <CreditCard />
          </div>
          <div>
            <span>Transactions</span>
            <strong>{transactions.length}</strong>
          </div>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Transaction</th>
              <th>Customer</th>
              <th>Method</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>{transaction.id}</td>
                <td>{transaction.customer}</td>
                <td>{transaction.method}</td>
                <td>${transaction.amount}</td>
                <td>
                  <Status value={transaction.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
function Reviews({ data, setData }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const filtered = data.filter(
    (review) =>
      (status === "All" || review.status === status) &&
      Object.values(review)
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <PageHead
        title="Reviews & Ratings"
        subtitle="Manage customer feedback."
      />
      <div className="toolbar">
        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reviews..."
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>All</option>
          <option>Published</option>
          <option>Pending</option>
        </select>
      </div>
      <div className="review-grid">
        {filtered.map((r) => (
          <article className="review-card" key={r.id}>
            <div className="review-top">
              <div>
                <strong>{r.buyer}</strong>
                <span>{r.product}</span>
              </div>
              {!filtered.length && <Empty text="No reviews found." />}
              <div className="stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    fill={n <= r.rating ? "currentColor" : "none"}
                  />
                ))}
              </div>
            </div>
            <p>{r.comment}</p>
            <div>
              <Status value={r.status} />
              <button
                className="text-btn"
                onClick={() => setData(data.filter((x) => x.id !== r.id))}
              >
                <Trash2 />
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
function SettingsPage({ settings, setSettings }) {
  const [saved, setSaved] = useState(false);
  const save = (e) => {
    e.preventDefault();
    setSettings({ ...settings });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };
  return (
    <>
      <PageHead title="Settings" subtitle="Configure your store preferences." />
      <form className="panel settings-panel" onSubmit={save}>
        <h3>Store Information</h3>
        <div className="form-grid">
          <FormField label="Store Name">
            <input
              value={settings.storeName}
              onChange={(e) =>
                setSettings({ ...settings, storeName: e.target.value })
              }
            />
          </FormField>
          <FormField label="Contact Email">
            <input
              type="email"
              value={settings.email}
              onChange={(e) =>
                setSettings({ ...settings, email: e.target.value })
              }
            />
          </FormField>
          <FormField label="Currency">
            <select
              value={settings.currency}
              onChange={(e) =>
                setSettings({ ...settings, currency: e.target.value })
              }
            >
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
            </select>
          </FormField>
        </div>
        <div className="toggle-row">
          <div>
            <strong>Order notifications</strong>
            <p>Receive alerts for new orders.</p>
          </div>
          <button
            type="button"
            className={settings.notifications ? "toggle on" : "toggle"}
            onClick={() =>
              setSettings({
                ...settings,
                notifications: !settings.notifications,
              })
            }
          >
            <i />
          </button>
        </div>
        <button className="primary-btn">
          {saved ? (
            <>
              <Check />
              Saved
            </>
          ) : (
            <>Save Changes</>
          )}
        </button>
      </form>
    </>
  );
}
function Profile({ auth, updateProfile, changePassword }) {
  const [profile, setProfile] = useState({
    name: auth.name,
    email: auth.email,
  });
  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const saveProfile = (event) => {
    event.preventDefault();
    updateProfile(profile);
    setMessage("Profile updated.");
  };
  const savePassword = (event) => {
    event.preventDefault();
    setError("");
    if (passwords.next.length < 6)
      return setError("Password must contain at least 6 characters.");
    if (passwords.next !== passwords.confirm)
      return setError("Passwords do not match.");
    try {
      changePassword({ current: passwords.current, next: passwords.next });
      setPasswords({ current: "", next: "", confirm: "" });
      setMessage("Password changed.");
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <>
      <PageHead title="Profile" subtitle="Manage your account details." />
      <section className="panel profile-card">
        <div className="profile-avatar">{auth.name.charAt(0)}</div>
        <h2>{auth.name}</h2>
        <p>{auth.email}</p>
        <Status value={auth.role} />
        <div className="profile-details">
          <div>
            <span>Account role</span>
            <b>{auth.role}</b>
          </div>
          <div>
            <span>Authentication</span>
            <b>Local / Demo Provider</b>
          </div>
        </div>
      </section>
      <div className="profile-forms">
        <form className="panel" onSubmit={saveProfile}>
          <h3>Edit Profile</h3>
          {message && <div className="success-note">{message}</div>}
          <div className="form-grid">
            <FormField label="Full Name">
              <input
                value={profile.name}
                onChange={(event) =>
                  setProfile({ ...profile, name: event.target.value })
                }
                required
              />
            </FormField>
            <FormField label="Email">
              <input
                type="email"
                value={profile.email}
                onChange={(event) =>
                  setProfile({ ...profile, email: event.target.value })
                }
                required
              />
            </FormField>
          </div>
          <button className="primary-btn">Save Profile</button>
        </form>
        <form className="panel" onSubmit={savePassword}>
          <h3>Change Password</h3>
          {error && <div className="alert"><AlertCircle />{error}</div>}
          <div className="form-grid">
            <FormField label="Current Password">
              <input
                type="password"
                value={passwords.current}
                onChange={(event) =>
                  setPasswords({ ...passwords, current: event.target.value })
                }
                required
              />
            </FormField>
            <FormField label="New Password">
              <input
                type="password"
                value={passwords.next}
                onChange={(event) =>
                  setPasswords({ ...passwords, next: event.target.value })
                }
                required
              />
            </FormField>
            <FormField label="Confirm Password">
              <input
                type="password"
                value={passwords.confirm}
                onChange={(event) =>
                  setPasswords({ ...passwords, confirm: event.target.value })
                }
                required
              />
            </FormField>
          </div>
          <button className="primary-btn">Change Password</button>
        </form>
      </div>
    </>
  );
}

function CartRoute(props) {
  const navigate = useNavigate();
  return <Cart {...props} navigate={navigate} />;
}

function CheckoutRoute(props) {
  const navigate = useNavigate();
  return <Checkout {...props} navigate={navigate} />;
}

function App() {
  initStorage();
  return (
    <AuthProvider>
      {(authApi) => {
        const [vendors, setVendors] = useStore("vendors"),
          [buyers, setBuyers] = useStore("buyers"),
          [products, setProducts] = useStore("products"),
          [categories, setCategories] = useStore("categories"),
          [shipping, setShipping] = useStore("shipping"),
          [orders, setOrders] = useStore("orders"),
          [cart, setCart] = useStore("cart"),
          [wishlist, setWishlist] = useStore("wishlist"),
          [transactions, setTransactions] = useStore("transactions"),
          [reviews, setReviews] = useStore("reviews"),
          [settings, setSettings] = useStore("settings");
        const app = (page) => (
          <Layout auth={authApi.auth} logout={authApi.logout}>
            {page}
          </Layout>
        );
        return (
          <Routes>
            <Route
              path="/login"
              element={<AuthPage type="login" authApi={authApi} />}
            />
            <Route
              path="/signup"
              element={<AuthPage type="signup" authApi={authApi} />}
            />
            <Route
              path="*"
              element={
                <ProtectedRoute auth={authApi.auth}>
                  {
                    <Routes>
                      <Route path="/" element={<Navigate to="/dashboard" />} />
                      <Route
                        path="/dashboard"
                        element={app(
                          <Dashboard
                            products={products}
                            vendors={vendors}
                            buyers={buyers}
                            orders={orders}
                          />,
                        )}
                      />
                      <Route
                        path="/vendors"
                        element={app(
                          <CrudPage
                            title="Vendors"
                            subtitle="Manage supplier accounts."
                            data={vendors}
                            setData={setVendors}
                            itemName="Vendor"
                            fields={[
                              { name: "name", label: "Name", required: true },
                              {
                                name: "email",
                                label: "Email",
                                type: "email",
                                required: true,
                              },
                              { name: "phone", label: "Phone", required: true },
                              {
                                name: "businessName",
                                label: "Business Name",
                                required: true,
                              },
                              {
                                name: "businessAddress",
                                label: "Business Address",
                                required: true,
                              },
                              {
                                name: "category",
                                label: "Category",
                                type: "select",
                                options: [
                                  "Electronics",
                                  "Fashion",
                                  "Home & Living",
                                ],
                              },
                              {
                                name: "status",
                                label: "Status",
                                type: "select",
                                options: ["Active", "Pending", "Inactive"],
                              },
                              {
                                name: "address",
                                label: "Address",
                                required: true,
                              },
                              {
                                name: "registrationDate",
                                label: "Registration Date",
                                type: "date",
                                required: true,
                              },
                            ]}
                          />,
                        )}
                      />
                      <Route
                        path="/buyers"
                        element={app(
                          <CrudPage
                            title="Buyers"
                            subtitle="Manage customer accounts."
                            data={buyers}
                            setData={setBuyers}
                            itemName="Buyer"
                            fields={[
                              { name: "name", label: "Name", required: true },
                              {
                                name: "email",
                                label: "Email",
                                type: "email",
                                required: true,
                              },
                              { name: "phone", label: "Phone", required: true },
                              {
                                name: "registrationDate",
                                label: "Registration Date",
                                type: "date",
                                required: true,
                              },
                              {
                                name: "status",
                                label: "Status",
                                type: "select",
                                options: ["Active", "Inactive"],
                              },
                              {
                                name: "address",
                                label: "Address",
                                required: true,
                              },
                            ]}
                          />,
                        )}
                      />
                      <Route
                        path="/products"
                        element={app(
                          <Products
                            data={products}
                            setData={setProducts}
                            categories={categories}
                            cart={cart}
                            setCart={setCart}
                            wishlist={wishlist}
                            setWishlist={setWishlist}
                          />,
                        )}
                      />
                      <Route
                        path="/categories"
                        element={app(
                          <CrudPage
                            title="Categories"
                            subtitle="Organize your catalog."
                            data={categories}
                            setData={setCategories}
                            itemName="Category"
                            fields={[
                              { name: "name", label: "Name", required: true },
                              {
                                name: "count",
                                label: "Products",
                                type: "number",
                                hidden: true,
                              },
                              {
                                name: "image",
                                label: "Category Image",
                              },
                              {
                                name: "description",
                                label: "Description",
                                type: "textarea",
                              },
                              {
                                name: "status",
                                label: "Status",
                                type: "select",
                                options: ["Active", "Inactive"],
                              },
                            ]}
                          />,
                        )}
                      />
                      <Route
                        path="/shipping"
                        element={app(
                          <CrudPage
                            title="Shipping Methods"
                            subtitle="Configure delivery options."
                            data={shipping}
                            setData={setShipping}
                            itemName="Method"
                            fields={[
                              { name: "name", label: "Method", required: true },
                              {
                                name: "description",
                                label: "Description",
                                type: "textarea",
                              },
                              {
                                name: "charge",
                                label: "Charge",
                                type: "number",
                                required: true,
                              },
                              {
                                name: "days",
                                label: "Delivery time",
                                required: true,
                              },
                              {
                                name: "status",
                                label: "Status",
                                type: "select",
                                options: ["Active", "Inactive"],
                              },
                            ]}
                          />,
                        )}
                      />
                      <Route
                        path="/orders"
                        element={app(
                          <Orders data={orders} setData={setOrders} />,
                        )}
                      />
                      <Route
                        path="/cart"
                        element={app(
                          <CartRoute
                            cart={cart}
                            setCart={setCart}
                            products={products}
                          />,
                        )}
                      />
                      <Route
                        path="/wishlist"
                        element={app(
                          <Wishlist
                            wishlist={wishlist}
                            setWishlist={setWishlist}
                            products={products}
                          />,
                        )}
                      />
                      <Route
                        path="/checkout"
                        element={app(
                          <CheckoutRoute
                            cart={cart}
                            products={products}
                            orders={orders}
                            setOrders={setOrders}
                            transactions={transactions}
                            setTransactions={setTransactions}
                            setCart={setCart}
                            shippingMethods={shipping}
                          />,
                        )}
                      />
                      <Route
                        path="/payments"
                        element={app(<Payments transactions={transactions} />)}
                      />
                      <Route
                        path="/reviews"
                        element={app(
                          <Reviews data={reviews} setData={setReviews} />,
                        )}
                      />
                      <Route
                        path="/settings"
                        element={app(
                          <SettingsPage
                            settings={settings}
                            setSettings={setSettings}
                          />,
                        )}
                      />
                      <Route
                        path="/profile"
                        element={app(
                          <Profile
                            auth={authApi.auth}
                            updateProfile={authApi.updateProfile}
                            changePassword={authApi.changePassword}
                          />,
                        )}
                      />
                    </Routes>
                  }
                </ProtectedRoute>
              }
            />
          </Routes>
        );
      }}
    </AuthProvider>
  );
}

export default App;
