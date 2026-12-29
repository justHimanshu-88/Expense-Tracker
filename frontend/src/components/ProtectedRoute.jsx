import useAuth from "../context/auth/useAuth";
import { Navigate, Outlet } from "react-router";
import { Loader } from "./Loader";

export function ProtectedRoute() {
    const { isAuthenticated, authLoading } = useAuth();

    if (authLoading) {
        return <Loader />;
    }

    return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
};