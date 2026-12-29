import ExpenseContext from "./context.js";
import api from "../../api/axios.js";
import useAuth from "../auth/useAuth.jsx";
import { useState, useEffect, useMemo } from "react";


function ExpenseProvider({ children }) {

    const { user } = useAuth();

    const [transactions, setTransactions] = useState([]);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        (() => {
            if (!user?._id) {
                setTransactions([]);
                return;
            }

            getTransactionData();
        })();

    }, [user?._id]);

    const summary = useMemo(() => {
        return transactions.reduce(
            (totals, tx) => {
                const amount = Number(tx.amount) || 0;

                if (tx.type === "income") {
                    totals.income += amount;
                } else if (tx.type === "expense") {
                    totals.expense += amount;
                }

                totals.balance = totals.income - totals.expense;
                return totals;
            },
            { income: 0, expense: 0, balance: 0 }
        );
    }, [transactions]);

    async function getTransactionData() {
        try {
            setIsLoading(true);

            const response = await api.get("/user/transaction-history");

            if (response?.status === 200 && response?.data?.data) {
                setTransactions(response?.data?.data);
            }

        } catch (error) {
            console.log(error.response || error.message)

        } finally {
            setIsLoading(false);
        }
    };

    async function addTransaction(formData) {
        try {
            const response = await api.post("/transaction/create", formData);

            if (response.status === 201) {
                return {
                    success: true,
                    message: response?.data?.message,
                    data: response?.data?.data,
                };
            }

        } catch (error) {

            return {
                success: false,
                message: error.response?.data?.message || error.message || 'something went wrong',
            };
        }
    };

    async function deleteTransaction(transactionId) {
        try {
            const response = await api.delete(`/transaction/delete/${transactionId}`);

            if (response.status === 200) {
                return {
                    success: true,
                    message: response?.data?.message,
                };
            }

        } catch (error) {

            return {
                success: false,
                message: error.response?.data?.message || error.message || 'something went wrong',
            };
        }
    };

    async function updateTransaction(transactionId, data) {
        try {
            const response = await api.patch(`/transaction/update/${transactionId}`, data);

            if (response.status === 200) {
                return {
                    success: true,
                    message: response?.data?.message,
                };
            }

        } catch (error) {

            return {
                success: false,
                message: error.response?.data?.message || error.message || 'something went wrong',
            };
        }
    }

    return (
        <ExpenseContext.Provider
            value={{
                transactions,
                summary,
                isMobileSidebarOpen,
                isLoading,
                setTransactions,
                getTransactionData,
                addTransaction,
                deleteTransaction,
                updateTransaction,
                setIsMobileSidebarOpen,
                setIsLoading,
            }}
        >
            {children}
        </ExpenseContext.Provider>
    );
}

export default ExpenseProvider;