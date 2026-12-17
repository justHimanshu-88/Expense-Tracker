import useTheme from "../../context/theme/useTheme";
import useAuth from "../../context/auth/useAuth";
import useExpense from "../../context/expense/useExpense";
import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router";
import { CATEGORIES } from "../../constants";
import { renderCategoryIcon } from "../../constants";
import { formatDate } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { ModalPopup } from "../../components/ModalPopup.jsx";
import { Loader } from "../../components/Loader.jsx";
import "./DashboardPage.css";


export function DashboardPage() {

    const { theme, setTheme } = useTheme();
    const { user, isLoading, setIsLoading, getUser, logoutUser } = useAuth();
    const {
        transactions,
        setTransactions,
        summary,
        getTransactionData,
        addTransaction,
        deleteTransaction,
    } = useExpense();
    const navigate = useNavigate();

    // Navigation & UI states
    const [activeNav, setActiveNav] = useState('dashboard');
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

    // Filter and Search state
    const [filterType, setFilterType] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Transaction Form states
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [txType, setTxType] = useState('expense');
    const [category, setCategory] = useState('Food & Dining');
    const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [formError, setFormError] = useState('');

    // Modal state
    const [modal, setModal] = useState({
        isOpen: false,
        type: '',
        title: '',
        message: '',
    });

    const profileDropdownRef = useRef(null);

    useEffect(() => {
        setIsLoading(true);

        if (!user) getUser();
        if (!transactions?.length) getTransactionData();
        if (user && transactions) setIsLoading(false);
    }, []);

    // Close profile dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                profileDropdownRef.current &&
                !profileDropdownRef.current.contains(event.target)
            ) {
                setIsProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Filtered transactions for Recent Transactions list
    const filteredTransactions = useMemo(() => {
        return transactions.filter((tx) => {
            const matchesType = filterType === 'all' || tx.type === filterType;
            const matchesSearch =
                tx.title?.toLowerCase().includes(searchQuery?.toLowerCase()) ||
                tx.category?.toLowerCase().includes(searchQuery?.toLowerCase());
            return matchesType && matchesSearch;
        });
    }, [transactions, filterType, searchQuery]);


    // Handle adding a new transaction
    const handleAddTransaction = async (e) => {
        e.preventDefault();
        setFormError('');

        if (!title.trim()) {
            setFormError('Please enter a transaction title.');
            return;
        }

        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            setFormError('Please enter a valid positive amount.');
            return;
        }

        setIsLoading(true);

        const newTx = {
            user: user._id,
            title: title.trim(),
            amount: numericAmount,
            type: txType,
            category,
            date: date || new Date().toISOString().split('T')[0],
        };

        const { success, message, data } = await addTransaction(newTx);

        if (success) {
            setIsLoading(false);

            setModal({
                isOpen: true,
                type: 'success',
                title: 'Added',
                message: message,
                autoCloseDuration: 2000,
            });

            setTransactions((prev) => [data, ...prev]);

            // Reset inputs
            setTitle('');
            setAmount('');

        } else {
            setIsLoading(false);

            setModal({
                isOpen: true,
                type: 'error',
                title: 'An error occurred.',
                message: message,
                autoCloseDuration: 2000,
            });
        }

    };

    // Handle deleting a transaction
    const handleDeleteTransaction = async (id) => {
        setIsLoading(true);

        const { success, message } = await deleteTransaction(id);

        if (success) {
            setIsLoading(false);

            setModal({
                isOpen: true,
                type: 'success',
                title: 'Deleted',
                message: message,
                autoCloseDuration: 2000,
            });

            setTransactions((prev) => prev.filter((item) => item._id !== id));

        } else {
            setIsLoading(false);

            setModal({
                isOpen: true,
                type: 'error',
                title: 'An error occurred.',
                message: message,
                autoCloseDuration: 2000,
            });
        }

    };

    // Handle navigation selection
    const handleNavClick = (navId, route) => {
        setActiveNav(navId);
        setIsMobileSidebarOpen(false);
        navigate(route);
    };


    return (
        <div className="dash-layout" data-theme={theme}>

            {/* Modal Popup */}
            <ModalPopup
                isOpen={modal.isOpen}
                type={modal.type}
                title={modal.title}
                message={modal.message}
                onClose={() => setModal((prev) => ({ ...prev, isOpen: false }))}
                autoCloseDuration={modal.autoCloseDuration}
            />

            {isLoading ? <Loader /> : ''}

            {/* Mobile Sidebar Backdrop Overlay */}
            <div
                className={`dash-sidebar-backdrop ${isMobileSidebarOpen ? 'open' : ''}`}
                onClick={() => setIsMobileSidebarOpen(false)}
            />

            {/* Left Sidebar Navigation (Navbar) */}
            <aside className={`dash-sidebar ${isMobileSidebarOpen ? 'open' : ''}`}>
                <div className="dash-sidebar-top">
                    {/* Brand Logo */}
                    <div className="dash-brand">
                        <div className="dash-brand-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                                <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                                <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                            </svg>
                        </div>
                        <span className="dash-brand-name">Expense Tracker</span>

                        {/* Close button visible only on mobile/tablet */}
                        <button
                            type="button"
                            className="dash-sidebar-close-btn"
                            onClick={() => setIsMobileSidebarOpen(false)}
                            aria-label="Close navigation menu"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18 6 6 18M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Navigation Links */}
                    <nav className="dash-nav-list" aria-label="Main Navigation">
                        <button
                            type="button"
                            className={`dash-nav-item ${activeNav === 'dashboard' ? 'active' : ''}`}
                            onClick={() => handleNavClick('dashboard', '/dashboard')}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                <polyline points="9 22 9 12 15 12 15 22" />
                            </svg>
                            <span>Dashboard</span>
                        </button>

                        <button
                            type="button"
                            className={`dash-nav-item ${activeNav === 'transactions' ? 'active' : ''}`}
                            onClick={() => handleNavClick('transactions', '/transactions')}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <span>Transactions</span>
                        </button>

                        <button
                            type="button"
                            className={`dash-nav-item ${activeNav === 'categories' ? 'active' : ''}`}
                            onClick={() => handleNavClick('categories', '/categories')}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                <line x1="12" y1="22.08" x2="12" y2="12" />
                            </svg>
                            <span>Categories</span>
                        </button>

                        <button
                            type="button"
                            className={`dash-nav-item ${activeNav === 'reports' ? 'active' : ''}`}
                            onClick={() => handleNavClick('reports', '/reports')}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="20" x2="18" y2="10" />
                                <line x1="12" y1="20" x2="12" y2="4" />
                                <line x1="6" y1="20" x2="6" y2="14" />
                            </svg>
                            <span>Reports</span>
                        </button>

                        <button
                            type="button"
                            className={`dash-nav-item ${activeNav === 'settings' ? 'active' : ''}`}
                            onClick={() => handleNavClick('settings', '/settings')}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="3" />
                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                            </svg>
                            <span>Settings</span>
                        </button>
                    </nav>

                    {/* Financial Motto Box */}
                    <div className="dash-motto-card">
                        <div className="dash-motto-icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                                <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                                <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                            </svg>
                        </div>
                        <p className="dash-motto-text">
                            Keep tracking your expenses to achieve your financial goals!
                        </p>
                    </div>
                </div>

                {/* Bottom Logout Button in Navbar */}
                <div className="dash-sidebar-bottom">
                    <button
                        type="button"
                        className="dash-sidebar-logout-btn"
                        onClick={logoutUser}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="dash-main-wrapper">
                {/* Top Header */}
                <header className="dash-header">
                    <div className="dash-header-left">
                        {/* Hamburger Trigger for Mobile & Tablet */}
                        <button
                            type="button"
                            className="dash-hamburger-btn"
                            onClick={() => setIsMobileSidebarOpen(true)}
                            aria-label="Open menu"
                        >
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="3" y1="12" x2="21" y2="12" />
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <line x1="3" y1="18" x2="21" y2="18" />
                            </svg>
                        </button>
                        <h1 className="dash-page-title">Dashboard</h1>
                    </div>

                    <div className="dash-header-right">
                        {/* Dark/Light Theme Toggle */}
                        <button
                            type="button"
                            className="dash-theme-btn"
                            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                            aria-label="Toggle Dark/Light Theme"
                            title={theme === "dark" ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            {theme === "dark" ? (
                                <svg
                                    width="19"
                                    height="19"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <circle cx="12" cy="12" r="4" />
                                    <path d="M12 2v2" />
                                    <path d="M12 20v2" />
                                    <path d="m4.93 4.93 1.41 1.41" />
                                    <path d="m17.66 17.66 1.41 1.41" />
                                    <path d="M2 12h2" />
                                    <path d="M20 12h2" />
                                    <path d="m6.34 17.66-1.41 1.41" />
                                    <path d="m19.07 4.93-1.41 1.41" />
                                </svg>
                            ) : (
                                <svg
                                    width="19"
                                    height="19"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                                </svg>
                            )}
                        </button>

                        {/* Profile Trigger + Dropdown Modal */}
                        <div className="dash-profile-menu-container" ref={profileDropdownRef}>
                            <button
                                type="button"
                                className={`dash-profile-trigger ${isProfileMenuOpen ? 'active' : ''}`}
                                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                                aria-expanded={isProfileMenuOpen}
                                aria-haspopup="true"
                            >
                                <div className="dash-profile-avatar">
                                    {user?.avatar ? (
                                        <img src={user.avatar} alt={user.fullname} />
                                    ) : (
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 256 256"
                                            width="256"
                                            height="256"
                                            role="img"
                                            aria-label="User Profile Icon"
                                        >
                                            <circle cx="128" cy="128" r="128" fill="#47CB5D" />
                                            <g fill="#FFFFFF">
                                                <circle cx="128" cy="102" r="39" />
                                                <rect x="56" y="148" width="144" height="58" rx="29" />
                                            </g>
                                        </svg>
                                    )}
                                </div>
                                <span className="dash-profile-name">{user?.fullname.split(" ")[0]}</span>
                                <svg
                                    className={`dash-profile-chevron ${isProfileMenuOpen ? 'rotated' : ''}`}
                                    width="15"
                                    height="15"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <polyline points="6 9 12 15 18 9" />
                                </svg>
                            </button>

                            {/* Profile Popup Modal Menu */}
                            <div
                                className={`dash-profile-dropdown ${isProfileMenuOpen ? 'open' : ''}`}
                                role="menu"
                            >
                                <div className="dash-dropdown-user-header">
                                    <span className="dash-dropdown-user-name">{user?.username}</span>
                                    <span className="dash-dropdown-user-email">{user?.email}</span>
                                </div>

                                <div className="dash-dropdown-divider" />

                                <button
                                    type="button"
                                    className="dash-dropdown-item"
                                    role="menuitem"
                                    onClick={() => {
                                        setIsProfileMenuOpen(false);
                                    }}
                                >
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                    <span>Profile Info</span>
                                </button>

                                <button
                                    type="button"
                                    className="dash-dropdown-item danger"
                                    role="menuitem"
                                    onClick={() => {
                                        setIsProfileMenuOpen(false);
                                        logoutUser();
                                    }}
                                >
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                    <span>Logout</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dashboard Body Content */}
                <main className="dash-content">
                    {/* Top 3 Financial Metric Cards */}
                    <section className="dash-metrics-grid" aria-label="Financial Summary">
                        {/* Total Income Card */}
                        <div className="dash-metric-card">
                            <div className="dash-metric-icon income">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="12" y1="5" x2="12" y2="19" />
                                    <polyline points="19 12 12 19 5 12" />
                                </svg>
                            </div>
                            <div className="dash-metric-details">
                                <span className="dash-metric-label">Total Income</span>
                                <div className="dash-metric-value income">{formatCurrency(summary.income)}</div>
                                <span className="dash-metric-trend positive">↗ 20% from last month</span>
                            </div>
                        </div>

                        {/* Total Expenses Card */}
                        <div className="dash-metric-card">
                            <div className="dash-metric-icon expense">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="12" y1="19" x2="12" y2="5" />
                                    <polyline points="5 12 12 5 19 12" />
                                </svg>
                            </div>
                            <div className="dash-metric-details">
                                <span className="dash-metric-label">Total Expenses</span>
                                <div className="dash-metric-value expense">{formatCurrency(summary.expense)}</div>
                                <span className="dash-metric-trend negative">↗ 10% from last month</span>
                            </div>
                        </div>

                        {/* Total Balance Card */}
                        <div className="dash-metric-card">
                            <div className="dash-metric-icon balance">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                                    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                                    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                                </svg>
                            </div>
                            <div className="dash-metric-details">
                                <span className="dash-metric-label">Total Balance</span>
                                <div className="dash-metric-value balance">{formatCurrency(summary.balance)}</div>
                                <span className="dash-metric-trend positive">↗ 15% from last month</span>
                            </div>
                        </div>
                    </section>

                    {/* Main Workspace Grid: Add New Transaction Form & Recent Transactions */}
                    <section className="dash-workspace-grid">
                        {/* Left Column: Add New Transaction Card */}
                        <div className="dash-panel-card">
                            <h2 className="dash-panel-title">Add New Transaction</h2>

                            <form className="dash-tx-form" onSubmit={handleAddTransaction} noValidate>
                                <div className="dash-form-row-2">
                                    {/* Title Input */}
                                    <div className="dash-field">
                                        <label htmlFor="tx-title" className="dash-label">Title</label>
                                        <input
                                            id="tx-title"
                                            type="text"
                                            className="dash-input"
                                            placeholder="e.g. Grocery Shopping"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            autoComplete="off"
                                        />
                                    </div>

                                    {/* Amount Input */}
                                    <div className="dash-field">
                                        <label htmlFor="tx-amount" className="dash-label">Amount (₹)</label>
                                        <input
                                            id="tx-amount"
                                            type="number"
                                            min="1"
                                            step="any"
                                            className="dash-input"
                                            placeholder="e.g. 500"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="dash-form-row-2">
                                    {/* Type Selector Buttons */}
                                    <div className="dash-field">
                                        <span className="dash-label">Type</span>
                                        <div className="dash-type-toggle">
                                            <button
                                                type="button"
                                                className={`dash-type-btn income ${txType === 'income' ? 'active' : ''}`}
                                                onClick={() => setTxType('income')}
                                            >
                                                <span>↓</span> Income
                                            </button>
                                            <button
                                                type="button"
                                                className={`dash-type-btn expense ${txType === 'expense' ? 'active' : ''}`}
                                                onClick={() => setTxType('expense')}
                                            >
                                                <span>↑</span> Expense
                                            </button>
                                        </div>
                                    </div>

                                    {/* Category Select */}
                                    <div className="dash-field">
                                        <label htmlFor="tx-category" className="dash-label">Category</label>
                                        <select
                                            id="tx-category"
                                            className="dash-select"
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value)}
                                        >
                                            {CATEGORIES?.map((cat) => (
                                                <option key={cat} value={cat}>
                                                    {cat}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Date Input */}
                                <div className="dash-field dash-date-field">
                                    <label htmlFor="tx-date" className="dash-label">Date</label>
                                    <input
                                        id="tx-date"
                                        type="date"
                                        className="dash-input"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                    />
                                </div>

                                {formError && <p className="dash-form-error">{formError}</p>}

                                <button type="submit" className="dash-submit-btn">
                                    Add Transaction
                                </button>
                            </form>
                        </div>

                        {/* Right Column: Recent Transactions Card */}
                        <div className="dash-panel-card">
                            <div className="dash-recent-header">
                                <h2 className="dash-panel-title">Recent Transactions</h2>

                                <div className="dash-recent-controls">
                                    {/* Type Filter */}
                                    <select
                                        className="dash-filter-select"
                                        aria-label="Filter transactions by type"
                                        value={filterType}
                                        onChange={(e) => setFilterType(e.target.value)}
                                    >
                                        <option value="all">All</option>
                                        <option value="income">Income</option>
                                        <option value="expense">Expense</option>
                                    </select>

                                    {/* Search Input */}
                                    <div className="dash-search-box">
                                        <input
                                            type="text"
                                            className="dash-search-input"
                                            placeholder="Search transactions..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                        <svg
                                            className="dash-search-icon"
                                            width="15"
                                            height="15"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <circle cx="11" cy="11" r="8" />
                                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* Transactions List */}
                            <div className="dash-tx-list">
                                {filteredTransactions.length === 0 ? (
                                    <div className="dash-empty-state">
                                        No transactions found.
                                    </div>
                                ) : (
                                    filteredTransactions.map((tx) => (
                                        <div key={tx._id} className="dash-tx-item">
                                            <div className="dash-tx-left">
                                                <div className={`dash-tx-icon ${tx.type}`}>
                                                    {renderCategoryIcon(tx.category)}
                                                </div>
                                                <div className="dash-tx-info">
                                                    <span className="dash-tx-title">{tx.title}</span>
                                                    <span className="dash-tx-meta">
                                                        {formatDate(tx.date)} • {tx.category}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="dash-tx-right">
                                                <span className={`dash-tx-amount ${tx.type}`}>
                                                    {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                                                </span>
                                                <button
                                                    type="button"
                                                    className="dash-tx-delete-btn"
                                                    onClick={() => handleDeleteTransaction(tx._id)}
                                                    aria-label={`Delete ${tx.title}`}
                                                    title="Delete transaction"
                                                >
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="3 6 5 6 21 6" />
                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {transactions.length > 0 && (
                                <div className="dash-recent-footer">
                                    <button
                                        type="button"
                                        className="dash-view-all-btn"
                                        onClick={() => handleNavClick('transactions', '/transactions')}
                                    >
                                        View All Transactions
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
}