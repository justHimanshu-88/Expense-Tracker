import { Routes, Route } from "react-router";
import { LoginPage } from "./pages/login/LoginPage";
import { RegisterPage } from "./pages/register/RegisterPage";
import { DashboardPage } from "./pages/dashboard/DashboardPage";
import "./App.css";

function App() {

    return (
        <Routes>
            <Route index element={<h1>Welcome to Expense Tracker</h1>} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="dashboard" element={<DashboardPage />} />
        </Routes>
    );
}

export default App
