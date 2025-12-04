import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { USER_ROLES } from '../utils/constants';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('access_token');
        const storedUser = localStorage.getItem('user_data');
        
        if (storedToken && storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('user_data');
            }
        }
        setLoading(false);
    }, []);

    const login = (userData, token) => {
        setUser(userData);
        localStorage.setItem('access_token', token);
        localStorage.setItem('user_data', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
        // Редирект обрабатывается в компонентах или роутере через useEffect/Navigate
    };

    const hasAccess = (requiredRole = null) => {
        if (!user) return false;
        if (requiredRole === null) return true;
        return user.role >= requiredRole;
    };
    
    const contextValue = useMemo(() => ({
        user,
        loading,
        isAuthenticated: !!user,
        login,
        logout,
        hasAccess,
    }), [user, loading]);

    if (loading) {
        return <div className="h-screen flex items-center justify-center">Загрузка...</div>;
    }

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}; 