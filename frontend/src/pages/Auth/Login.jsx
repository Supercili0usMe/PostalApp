import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PATHS, USER_ROLES } from '../../utils/constants';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = (role) => {
        // Имитация данных с бэкенда
        const dummyUser = { 
            id: role + 100, 
            email: role === USER_ROLES.ADMIN ? 'admin@app.com' : 'client@app.com', 
            role: role 
        };
        const dummyToken = `fake-jwt-token-${role}`;
        
        // Вход через контекст
        login(dummyUser, dummyToken);
        
        // Реальный редирект роутера
        navigate(PATHS.OFFICES);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="max-w-md w-full bg-white shadow-xl rounded-xl p-8 border border-gray-100">
                <h2 className="text-3xl font-extrabold text-gray-800 mb-6 text-center">Вход в PostalApp</h2>
                
                <div className="space-y-4">
                    <button 
                        onClick={() => handleLogin(USER_ROLES.CLIENT)} 
                        className="w-full py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                    >
                        Клиент
                    </button>
                    <button 
                        onClick={() => handleLogin(USER_ROLES.EMPLOYEE)} 
                        className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                    >
                        Сотрудник
                    </button>
                    <button 
                        onClick={() => handleLogin(USER_ROLES.ADMIN)} 
                        className="w-full py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                    >
                        Администратор
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;