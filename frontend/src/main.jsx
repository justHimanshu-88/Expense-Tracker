import App from "./App.jsx";
import AuthProvider from "./context/auth/AuthContext.jsx";
import ThemeProvider from "./context/theme/ThemeContext.jsx";
import ExpenseProvider from "./context/expense/ExpenseContext.jsx";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./index.css";

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <ThemeProvider>
                <AuthProvider>
                    <ExpenseProvider>
                        <App />
                    </ExpenseProvider>
                </AuthProvider>
            </ThemeProvider>
        </BrowserRouter>
    </StrictMode>
)
