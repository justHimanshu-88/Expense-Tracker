import useTheme from "../../context/theme/useTheme";
import useAuth from "../../context/auth/useAuth";
import useExpense from "../../context/expense/useExpense";
import { useState, useEffect, useRef, useMemo } from "react";
import { CATEGORIES, renderCategoryIcon } from "../../constants";
import { formatDate } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { Navbar } from "../../components/Navbar";
import { ModalPopup } from "../../components/ModalPopup";
import { Loader } from "../../components/Loader";
import "./TransactionsPage.css";


const ITEMS_PER_PAGE = 8;

export function TransactionsPage() {

    const { theme, setTheme } = useTheme();
    const { user, } = useAuth();
    const {
        transactions,
        isLoading,
        setTransactions,
        setIsLoading,
        setIsMobileSidebarOpen,
        addTransaction,
        updateTransaction,
        deleteTransaction
    } = useExpense();

    // Profile Menu state
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const profileDropdownRef = useRef(null);

    // Filter & Pagination states
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [dateRange, setDateRange] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    // Add / Edit Modal state
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingTx, setEditingTx] = useState(null);
    const [formTitle, setFormTitle] = useState('');
    const [formAmount, setFormAmount] = useState('');
    const [formType, setFormType] = useState('expense');
    const [formCategory, setFormCategory] = useState('Food & Dining');
    const [formDate, setFormDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [formError, setFormError] = useState('');

    // Delete Confirmation Modal state
    const [deleteTarget, setDeleteTarget] = useState(null);

    // Toast feedback state
    const [toastMessage, setToastMessage] = useState('');

    // Modal state
    const [modal, setModal] = useState({
        isOpen: false,
        type: '',
        title: '',
        message: '',
    });

    // Close profile dropdown on outside click
    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target)) {
                setIsProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);

        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    // Auto-hide toast notification
    useEffect(() => {
        if (!toastMessage) return;
        const timer = setTimeout(() => setToastMessage(''), 5000);
        return () => clearTimeout(timer);
    }, [toastMessage]);

    // Reset to page 1 whenever filters change
    useEffect(() => {
        () => setCurrentPage(1);
    }, [searchQuery, typeFilter, categoryFilter, dateRange]);

    // Apply search, type, category, and date filters
    const filteredTransactions = useMemo(() => {
        const now = new Date();
        const query = searchQuery.trim().toLowerCase();

        return transactions
            .filter((tx) => {
                if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
                if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;

                if (query) {
                    const matchTitle = tx.title.toLowerCase().includes(query);
                    const matchCategory = tx.category.toLowerCase().includes(query);
                    const matchNote = (tx.note || '').toLowerCase().includes(query);
                    if (!matchTitle && !matchCategory && !matchNote) return false;
                }

                if (dateRange !== 'all' && tx.date) {
                    const txDate = new Date(tx.date);
                    if (!isNaN(txDate.getTime())) {
                        const diffDays = (now - txDate) / (1000 * 60 * 60 * 24);
                        if (dateRange === 'this_month') {
                            if (
                                txDate.getMonth() !== now.getMonth() ||
                                txDate.getFullYear() !== now.getFullYear()
                            ) {
                                return false;
                            }
                        } else if (dateRange === 'last_30' && diffDays > 30) {
                            return false;
                        } else if (dateRange === 'last_90' && diffDays > 90) {
                            return false;
                        } else if (dateRange === 'this_year' && txDate.getFullYear() !== now.getFullYear()) {
                            return false;
                        }
                    }
                }

                return true;
            })
            .sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [transactions, searchQuery, typeFilter, categoryFilter, dateRange]);

    // Pagination slice
    const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE));
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = currentPage * ITEMS_PER_PAGE

    const paginatedTransactions = filteredTransactions.slice(
        startIndex,
        endIndex
    );

    // Open modal for creating a new transaction
    const openAddModal = () => {
        setEditingTx(null);
        setFormTitle('');
        setFormAmount('');
        setFormType('expense');
        setFormCategory('Food & Dining');
        setFormDate(new Date().toISOString().split('T')[0]);
        setFormError('');
        setIsFormModalOpen(true);
    };

    // Open modal pre-filled for updating an existing transaction
    const openEditModal = (tx) => {
        setEditingTx(tx);
        setFormTitle(tx.title);
        setFormAmount(String(tx.amount));
        setFormType(tx.type);
        setFormCategory(tx.category);
        setFormDate(tx.date.split('T')[0]);
        setFormError('');
        setIsFormModalOpen(true);
    };

    // Save new or updated transaction
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormError('');

        if (!formTitle.trim()) {
            setFormError('Please enter a transaction title.');
            return;
        }

        const numericAmount = parseFloat(formAmount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            setFormError('Please enter a valid positive amount.');
            return;
        }

        if (editingTx) {
            setIsLoading(true);

            const id = editingTx._id;
            const data = {
                title: formTitle.trim(),
                amount: numericAmount,
                type: formType,
                category: formCategory,
                date: formDate
            };

            const { success, message } = await updateTransaction(id, data);

            if (success) {
                setIsLoading(false);

                setTransactions((prev) =>
                    prev.map((item) =>
                        item._id === editingTx._id
                            ? {
                                ...item,
                                title: formTitle.trim(),
                                amount: numericAmount,
                                type: formType,
                                category: formCategory,
                                date: formDate,
                            }
                            : item
                    )
                );
                setToastMessage('Transaction updated successfully.');

            } else {
                setIsLoading(false);

                setModal({
                    isOpen: true,
                    type: 'error',
                    title: 'An error occurred!',
                    message: message,
                });
            }

        } else {
            setIsLoading(true);

            const newTx = {
                user: user._id,
                title: formTitle.trim(),
                amount: numericAmount,
                type: formType,
                category: formCategory,
                date: formDate || new Date().toISOString().split('T')[0],
            };

            const { success, message, data } = await addTransaction(newTx);

            if (success) {
                setIsLoading(false);

                setTransactions((prev) => [data, ...prev]);
                setToastMessage('New transaction added.');

            } else {
                setIsLoading(false);

                setModal({
                    isOpen: true,
                    type: 'error',
                    title: 'An error occurred!',
                    message: message,
                });
            }
        }

        setIsFormModalOpen(false);
    };

    // Confirm delete transaction
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        setIsLoading(true);

        const id = deleteTarget._id;
        const { success, message } = await deleteTransaction(id);

        if (success) {
            setIsLoading(false);

            setTransactions((prev) => prev.filter((item) => item._id !== deleteTarget._id));
            setToastMessage(`Deleted "${deleteTarget.title}".`);

        } else {
            setIsLoading(false);

            setModal({
                isOpen: true,
                type: 'error',
                title: 'An error occurred!',
                message: message,
            });
        }

        setDeleteTarget(null);
    };


    return (
        <div className="tx-layout" data-theme={theme}>

            {/* Modal Popup */}
            <ModalPopup
                isOpen={modal.isOpen}
                type={modal.type}
                title={modal.title}
                message={modal.message}
                onClose={() => setModal((prev) => ({ ...prev, isOpen: false }))}
            />

            {isLoading ? <Loader /> : ''}

            {/* Left Sidebar Navigation (Navbar) */}
            <Navbar />

            {/* Main Content Wrapper */}
            <div className="tx-main-wrapper">
                {/* Top Header */}
                <header className="tx-header">
                    <div className="tx-header-left">
                        <button
                            type="button"
                            className="tx-hamburger-btn"
                            onClick={() => setIsMobileSidebarOpen(true)}
                            aria-label="Open menu"
                        >
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="3" y1="12" x2="21" y2="12" />
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <line x1="3" y1="18" x2="21" y2="18" />
                            </svg>
                        </button>
                        <div className="tx-title-group">
                            <h1 className="tx-page-title">Transactions</h1>
                            <p className="tx-page-subtitle">
                                Manage, view, and organize all your income and expenses ({filteredTransactions.length} total)
                            </p>
                        </div>
                    </div>

                    <div className="tx-header-right">
                        {/* Dark/Light Theme Toggle */}
                        <button
                            type="button"
                            className="tx-theme-btn"
                            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                            aria-label="Toggle theme"
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            {theme === 'dark' ? (
                                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="4" />
                                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                                </svg>
                            ) : (
                                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                                </svg>
                            )}
                        </button>

                        {/* Profile Dropdown Modal */}
                        <div className="tx-profile-container" ref={profileDropdownRef}>
                            <button
                                type="button"
                                className={`tx-profile-trigger ${isProfileMenuOpen ? 'active' : ''}`}
                                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                                aria-expanded={isProfileMenuOpen}
                                aria-haspopup="true"
                            >
                                <div className="tx-profile-avatar">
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
                                <span className="tx-profile-name">{user?.fullname.split(" ")[0]}</span>
                                <svg
                                    className={`tx-profile-chevron ${isProfileMenuOpen ? 'rotated' : ''}`}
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

                            <div
                                className={`tx-profile-dropdown ${isProfileMenuOpen ? 'open' : ''}`}
                                role="menu"
                            >
                                <div className="tx-dropdown-header">
                                    <span className="tx-dropdown-name">{user?.username}</span>
                                    <span className="tx-dropdown-email">{user?.email}</span>
                                </div>
                                <div className="tx-dropdown-divider" />
                                <button
                                    type="button"
                                    className="tx-dropdown-item"
                                    role="menuitem"
                                    onClick={() => {
                                        setIsProfileMenuOpen(false);
                                    }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                    <span>Profile Info</span>
                                </button>
                                <button
                                    type="button"
                                    className="tx-dropdown-item danger"
                                    role="menuitem"
                                    onClick={() => {
                                        setIsProfileMenuOpen(false);
                                    }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

                {/* Main Page Content */}
                <main className="tx-content">
                    {/* Filter & Action Toolbar (No Dashboard Summary Cards, No Payment Method) */}
                    <section className="tx-toolbar-card" aria-label="Filter and actions">
                        <div className="tx-filters-group">
                            {/* Search */}
                            <div className="tx-filter-field search-field">
                                <label htmlFor="tx-search" className="tx-filter-label">Search</label>
                                <div className="tx-search-wrapper">
                                    <span className="tx-search-leading">
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="11" cy="11" r="8" />
                                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                        </svg>
                                    </span>
                                    <input
                                        id="tx-search"
                                        type="text"
                                        className="tx-search-input"
                                        placeholder="Search by title, category, or note..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            className="tx-search-clear"
                                            onClick={() => setSearchQuery('')}
                                            aria-label="Clear search"
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                                <path d="M18 6 6 18M6 6l12 12" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Type Filter */}
                            <div className="tx-filter-field">
                                <label htmlFor="tx-type-filter" className="tx-filter-label">Type</label>
                                <select
                                    id="tx-type-filter"
                                    className="tx-select-control"
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                >
                                    <option value="all">All</option>
                                    <option value="income">Income</option>
                                    <option value="expense">Expense</option>
                                </select>
                            </div>

                            {/* Category Filter */}
                            <div className="tx-filter-field">
                                <label htmlFor="tx-category-filter" className="tx-filter-label">Category</label>
                                <select
                                    id="tx-category-filter"
                                    className="tx-select-control"
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                >
                                    <option value="all">All Categories</option>
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Date Filter */}
                            <div className="tx-filter-field">
                                <label htmlFor="tx-date-filter" className="tx-filter-label">Date</label>
                                <select
                                    id="tx-date-filter"
                                    className="tx-select-control"
                                    value={dateRange}
                                    onChange={(e) => setDateRange(e.target.value)}
                                >
                                    <option value="all">All Time</option>
                                    <option value="this_month">This Month</option>
                                    <option value="last_30">Last 30 Days</option>
                                    <option value="last_90">Last 3 Months</option>
                                    <option value="this_year">This Year</option>
                                </select>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="tx-toolbar-actions">
                            <button
                                type="button"
                                className="tx-btn-primary"
                                onClick={openAddModal}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="12" y1="5" x2="12" y2="19" />
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                </svg>
                                <span>Add Transaction</span>
                            </button>
                        </div>
                    </section>

                    {/* Transactions Table / Mobile Cards Container */}
                    <section className="tx-table-card" aria-label="Transactions list">
                        {paginatedTransactions.length === 0 ? (
                            <div className="tx-empty-state">
                                <div className="tx-empty-icon">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                        <line x1="9" y1="15" x2="15" y2="15" />
                                    </svg>
                                </div>
                                <h2 className="tx-empty-title">No transactions found</h2>
                                <p className="tx-empty-desc">
                                    Try adjusting your search or filters, or click "Add Transaction" to record a new entry.
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Desktop & Tablet Table View */}
                                <div className="tx-table-responsive">
                                    <table className="tx-table">
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>Title</th>
                                                <th>Category</th>
                                                <th>Type</th>
                                                <th className="align-right">Amount</th>
                                                <th className="align-center">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginatedTransactions.map((tx) => (
                                                <tr key={tx._id}>
                                                    <td className="tx-date-cell">{formatDate(tx.date)}</td>
                                                    <td>
                                                        <div>
                                                            <span className="tx-row-title">{tx.title}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className="tx-category-pill">
                                                            {renderCategoryIcon(tx.category)}
                                                            <span>{tx.category}</span>
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className={`tx-type-pill ${tx.type}`}>
                                                            {tx.type === 'income' ? 'Income' : 'Expense'}
                                                        </span>
                                                    </td>
                                                    <td className="align-right">
                                                        <span className={`tx-amount-text ${tx.type}`}>
                                                            {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                                                        </span>
                                                    </td>
                                                    <td className="align-center">
                                                        <div className="tx-actions-cell">
                                                            {/* Marker / Pen Icon for Updating Transaction */}
                                                            <button
                                                                type="button"
                                                                className="tx-icon-action edit"
                                                                onClick={() => openEditModal(tx)}
                                                                aria-label={`Edit ${tx.title}`}
                                                                title="Update transaction"
                                                            >
                                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                                                                    <path d="m15 5 4 4" />
                                                                </svg>
                                                            </button>

                                                            {/* Delete Icon */}
                                                            <button
                                                                type="button"
                                                                className="tx-icon-action delete"
                                                                onClick={() => setDeleteTarget(tx)}
                                                                aria-label={`Delete ${tx.title}`}
                                                                title="Delete transaction"
                                                            >
                                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <polyline points="3 6 5 6 21 6" />
                                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile Card List View (<= 768px) */}
                                <div className="tx-mobile-list">
                                    {paginatedTransactions.map((tx) => (
                                        <div key={tx._id} className="tx-mobile-card">
                                            <div className="tx-mobile-card-top">
                                                <div className="tx-title-cell">
                                                    <span className="tx-row-title">{tx.title}</span>
                                                    <span style={{ fontSize: '0.76rem', color: 'var(--tx-text-secondary)' }}>
                                                        {formatDate(tx.date)}
                                                    </span>
                                                </div>
                                                <span className={`tx-amount-text ${tx.type}`}>
                                                    {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                                                </span>
                                            </div>

                                            <div className="tx-mobile-card-bottom">
                                                <div className="tx-mobile-badges">
                                                    <span className="tx-category-pill">
                                                        {renderCategoryIcon(tx.category)}
                                                        <span>{tx.category}</span>
                                                    </span>
                                                    <span className={`tx-type-pill ${tx.type}`}>
                                                        {tx.type === 'income' ? 'Income' : 'Expense'}
                                                    </span>
                                                </div>

                                                <div className="tx-actions-cell">
                                                    <button
                                                        type="button"
                                                        className="tx-icon-action edit"
                                                        onClick={() => openEditModal(tx)}
                                                        aria-label={`Edit ${tx.title}`}
                                                        title="Update transaction"
                                                    >
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                                                            <path d="m15 5 4 4" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="tx-icon-action delete"
                                                        onClick={() => setDeleteTarget(tx)}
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
                                        </div>
                                    ))}
                                </div>

                                {/* Pagination Footer */}
                                <div className="tx-pagination-footer">
                                    <span className="tx-pagination-info">
                                        Showing {startIndex + 1} to{' '}
                                        {Math.min(startIndex + ITEMS_PER_PAGE, filteredTransactions.length)} of{' '}
                                        {filteredTransactions.length} transactions
                                    </span>

                                    <div className="tx-pagination-controls">
                                        <button
                                            type="button"
                                            className="tx-page-btn"
                                            disabled={currentPage === 1}
                                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                            aria-label="Previous page"
                                        >
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                                <polyline points="15 18 9 12 15 6" />
                                            </svg>
                                        </button>

                                        {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
                                            <button
                                                key={pageNum}
                                                type="button"
                                                className={`tx-page-btn ${currentPage === pageNum ? 'active' : ''}`}
                                                onClick={() => setCurrentPage(pageNum)}
                                            >
                                                {pageNum}
                                            </button>
                                        ))}

                                        <button
                                            type="button"
                                            className="tx-page-btn"
                                            disabled={currentPage === totalPages}
                                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                            aria-label="Next page"
                                        >
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </section>
                </main>
            </div>

            {/* Add / Update Transaction Modal */}
            {isFormModalOpen && (
                <div
                    className="tx-modal-backdrop"
                    onClick={() => setIsFormModalOpen(false)}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="tx-modal-heading"
                >
                    <div className="tx-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="tx-modal-header">
                            <h2 id="tx-modal-heading" className="tx-modal-title">
                                {editingTx ? 'Update Transaction' : 'Add Transaction'}
                            </h2>
                            <button
                                type="button"
                                className="tx-modal-close"
                                onClick={() => setIsFormModalOpen(false)}
                                aria-label="Close modal"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                    <path d="M18 6 6 18M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form className="tx-modal-form" onSubmit={handleFormSubmit} noValidate>
                            <div className="tx-form-field">
                                <label htmlFor="modal-title" className="tx-form-label">Title</label>
                                <input
                                    id="modal-title"
                                    type="text"
                                    className="tx-form-input"
                                    placeholder="e.g. Weekly Groceries"
                                    value={formTitle}
                                    onChange={(e) => setFormTitle(e.target.value)}
                                    autoComplete="off"
                                />
                            </div>

                            <div className="tx-form-grid-2">
                                <div className="tx-form-field">
                                    <label htmlFor="modal-amount" className="tx-form-label">Amount (₹)</label>
                                    <input
                                        id="modal-amount"
                                        type="number"
                                        min="1"
                                        step="any"
                                        className="tx-form-input"
                                        placeholder="e.g. 1200"
                                        value={formAmount}
                                        onChange={(e) => setFormAmount(e.target.value)}
                                    />
                                </div>

                                <div className="tx-form-field">
                                    <label htmlFor="modal-date" className="tx-form-label">Date</label>
                                    <input
                                        id="modal-date"
                                        type="date"
                                        className="tx-form-input"
                                        value={formDate}
                                        onChange={(e) => setFormDate(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="tx-form-grid-2">
                                <div className="tx-form-field">
                                    <span className="tx-form-label">Type</span>
                                    <div className="tx-type-toggle">
                                        <button
                                            type="button"
                                            className={`tx-type-btn income ${formType === 'income' ? 'active' : ''}`}
                                            onClick={() => setFormType('income')}
                                        >
                                            ↓ Income
                                        </button>
                                        <button
                                            type="button"
                                            className={`tx-type-btn expense ${formType === 'expense' ? 'active' : ''}`}
                                            onClick={() => setFormType('expense')}
                                        >
                                            ↑ Expense
                                        </button>
                                    </div>
                                </div>

                                <div className="tx-form-field">
                                    <label htmlFor="modal-category" className="tx-form-label">Category</label>
                                    <select
                                        id="modal-category"
                                        className="tx-form-select"
                                        value={formCategory}
                                        onChange={(e) => setFormCategory(e.target.value)}
                                    >
                                        {CATEGORIES.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {formError && <p className="tx-form-error">{formError}</p>}

                            <div className="tx-modal-footer">
                                <button
                                    type="button"
                                    className="tx-btn-secondary"
                                    onClick={() => setIsFormModalOpen(false)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="tx-btn-primary">
                                    {editingTx ? 'Save Changes' : 'Add Transaction'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div
                    className="tx-modal-backdrop"
                    onClick={() => setDeleteTarget(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="tx-delete-heading"
                >
                    <div className="tx-modal-card compact" onClick={(e) => e.stopPropagation()}>
                        <div className="tx-modal-header">
                            <h2 id="tx-delete-heading" className="tx-modal-title">Delete Transaction</h2>
                            <button
                                type="button"
                                className="tx-modal-close"
                                onClick={() => setDeleteTarget(null)}
                                aria-label="Close modal"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                    <path d="M18 6 6 18M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <p className="tx-confirm-text">
                            Are you sure you want to delete <strong>"{deleteTarget.title}"</strong> ({' '}
                            {formatCurrency(deleteTarget.amount)})? This action cannot be undone.
                        </p>
                        <div className="tx-modal-footer">
                            <button
                                type="button"
                                className="tx-btn-secondary"
                                onClick={() => setDeleteTarget(null)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="tx-btn-danger"
                                onClick={handleConfirmDelete}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Subtle Toast Notification */}
            {toastMessage && (
                <div className="tx-toast" role="status" aria-live="polite">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{toastMessage}</span>
                </div>
            )}
        </div>
    );
}