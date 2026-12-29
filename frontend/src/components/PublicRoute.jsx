import useAuth from "../context/auth/useAuth";
import { Navigate, Outlet } from "react-router";
import { Loader } from "./Loader";

export function PublicRoute() {
    const { isAuthenticated, authLoading } = useAuth();

    if (authLoading) {
        return <Loader />;
    }

    return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
};