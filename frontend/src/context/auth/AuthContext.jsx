import AuthContext from "./context.js";
import api from "../../api/axios.js";
import { useState } from "react";

function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function getUser() {
        try {
            setIsLoading(true);

            const response = await api.get("/user/current-user");

            if (response.status === 200) {
                setUser(response?.data?.data);
                setIsAuthenticated(true);
                setIsLoading(false);
            }

        } catch (error) {
            console.log(error.response)

        } finally {
            setIsLoading(false);
        }
    };

    async function logoutUser() {
        try {
            setIsLoading(true);

            const response = await api.post("/user/logout");

            if (response.status === 200) {
                setUser(null);
                setIsAuthenticated(false);
                setIsLoading(false);
                window.location.href = "/";
            }

        } catch (error) {
            console.log(error.response)

        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                isLoading,
                setUser,
                setIsAuthenticated,
                setIsLoading,
                getUser,
                logoutUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;