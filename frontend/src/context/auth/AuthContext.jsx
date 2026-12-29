import AuthContext from "./context.js";
import api from "../../api/axios.js";
import { useState, useEffect } from "react";

function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        getUser();
    }, []);

    async function getUser() {
        try {
            setAuthLoading(true);

            const response = await api.get("/user/current-user");

            if (response.status === 200) {
                setUser(response?.data?.data);
                setIsAuthenticated(true);

                return {
                    success: true,
                    message: response?.data?.message
                };
            }

        } catch (error) {
            console.log(error.response || error.message);
            setUser(null);
            setIsAuthenticated(false);

            return {
                success: false,
                message: error.response?.data?.message || error.message || 'Something went wrong',
            };

        } finally {
            setAuthLoading(false);
        }
    };

    async function logoutUser() {
        try {
            setAuthLoading(true);
            await api.post("/user/logout");

        } catch (error) {
            console.log(error.response || error.message)

        } finally {
            setUser(null);
            setIsAuthenticated(false);
            setAuthLoading(false);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                authLoading,
                setUser,
                setIsAuthenticated,
                setAuthLoading,
                getUser,
                logoutUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;