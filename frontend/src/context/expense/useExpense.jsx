import ExpenseContext from "./context";
import { useContext } from "react";

function useExpense() {
    const context = useContext(ExpenseContext);

    if (!context) {
        throw new Error('useExpense must be consumed within an ExpenseProvider')
    }

    return context;
}

export default useExpense;