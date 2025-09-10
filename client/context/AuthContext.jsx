
import { createContext } from "react";
import axios from "axios"
import { useState, useEffect } from "react";
import { io } from "socket.io-client"
import toast from "react-hot-toast";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [authUser, setAuthUser] = useState(null); 
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [socket, setSocket] = useState(null);
    const [isLoading, setIsLoading] = useState(true); 

    const checkAuth = async () => {
        try {
            const { data } = await axios.get("/api/auth/check");
            if (data.success) {
                setAuthUser(data.user);
                connectSocket(data.user);
            }
        } catch (error) {
            console.error("Auth check failed:", error);
            
            localStorage.removeItem("token");
            setToken(null);
            axios.defaults.headers.common["token"] = null;
        } finally {
            setIsLoading(false);
        }
    }

    const login = async (state, credentials) => {
        try {
            const { data } = await axios.post(`/api/auth/${state}`, credentials);
            if (data.success) {
                setAuthUser(data.userData || data.user);
                connectSocket(data.userData || data.user);
                axios.defaults.headers.common["token"] = data.token;
                setToken(data.token);
                localStorage.setItem("token", data.token);
                toast.success(data.message);
                return { success: true };
            } else {
                toast.error(data.message);
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error("Login error:", error);
            const message = error.response?.data?.message || error.message;
            toast.error(message);
            return { success: false, message };
        }
    }

    const logout = async () => {
        localStorage.removeItem("token");
        setToken(null);
        setAuthUser(null);
        setOnlineUsers([]);
        axios.defaults.headers.common["token"] = null;
        toast.success("Logged out successfully");
        if (socket) {
            socket.disconnect();
            setSocket(null);
        }
    }

    // Update profile function to handle user profile updates
    const updateProfile = async (body) => {
        try {
            const { data } = await axios.put("/api/auth/update-profile", body);
            if (data.success) {
                setAuthUser(data.user);
                toast.success("Profile updated successfully");
                return { success: true };
            }
            return { success: false, message: data.message };
        } catch (error) {
            console.error("Update profile error:", error);
            const message = error.response?.data?.message || error.message;
            toast.error(message);
            return { success: false, message };
        }
    }

    // Connect socket function to handle socket connection and online users updates
    const connectSocket = (userData) => {
        if (!userData || socket?.connected) return;
        
        const newSocket = io(backendUrl, {
            query: {
                userId: userData._id,
            }
        });
        
        setSocket(newSocket);

        newSocket.on("getOnlineUsers", (userIds) => {
            setOnlineUsers(userIds);
        });

        newSocket.on("connect_error", (error) => {
            console.error("Socket connection error:", error);
        });
    }

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common["token"] = token;
            checkAuth(); 
        } else {
            setIsLoading(false);
        }
    }, [token]); 

    const value = {
        authUser,
        onlineUsers,
        socket,
        login,
        logout,
        updateProfile,
        isLoading
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}