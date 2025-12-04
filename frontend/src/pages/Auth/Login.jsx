// frontend/src/pages/Auth/Login.jsx
import React from 'react';

// =====================================================================
// ВСТРОЕННЫЕ ЗАВИСИМОСТИ (для автономности и устранения ошибок импорта)
// =====================================================================

// Имитация Link из 'react-router-dom'
const Link = ({ to, children, className }) => (
    <a href="#" onClick={(e) => { e.preventDefault(); console.log(`Navigating to: ${to}`); }} className={className}>
        {children}
    </a>
);

// Имитация констант, которые ранее импортировались из '../../utils/constants'
const USER_ROLES = {
    CLIENT: 'Клиент', 
    EMPLOYEE: 'Сотрудник',
    ADMIN: 'Админ',
};

const PATHS = {
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    OFFICES: '/offices',
    SHIPMENTS: '/shipments',
    ADMIN_DASHBOARD: '/admin',
};

// Имитация хука useAuth, который ранее импортировался из '../../context/AuthContext'
// В реальном приложении эта функция будет использовать контекст для обновления глобального состояния аутентификации
const useAuth = () => {
    // В этом файле нам нужна только функция login. 
    // Она имитирует успешный вход и логирует данные в консоль.
    const login = (user, token) => {
        console.log("LOGIN SUCCESSFUL:");
        console.log("User Data:", user);
        console.log("Token:", token);
        // В реальном приложении здесь будет выполнено перенаправление на PATHS.HOME
        console.log(`Redirecting to ${PATHS.HOME}`); 
    };

    return { login };
};

// =====================================================================
// КОМПОНЕНТ
// =====================================================================

const Login = () => {
    const { login } = useAuth();

    // Заглушка: имитация успешного входа
    const handleLogin = (role) => {
        const dummyUser = { 
            id: role + 100, 
            email: role === USER_ROLES.ADMIN ? 'admin@app.com' : (role === USER_ROLES.EMPLOYEE ? 'employee@app.com' : 'client@app.com'), 
            role: role 
        };
        const dummyToken = `fake-jwt-token-role-${role}`;
        
        // Вызов имитации функции входа
        login(dummyUser, dummyToken);
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-8 bg-white shadow-2xl rounded-xl border border-gray-100 transform hover:scale-[1.01] transition duration-300">
            <h2 className="text-4xl font-extrabold text-gray-800 mb-8 text-center border-b pb-4">Вход в систему</h2>
            <p className="text-center text-md text-gray-500 mb-8">
                Для демонстрации навигации выберите одну из ролей для имитации успешного входа.
            </p>
            
            <div className="space-y-4">
                <button 
                    onClick={() => handleLogin(USER_ROLES.ADMIN)} 
                    className="w-full py-3 px-4 bg-purple-600 text-white font-bold rounded-lg shadow-lg hover:bg-purple-700 transition duration-300 transform hover:shadow-xl"
                >
                    Войти как Администратор ({USER_ROLES.ADMIN})
                </button>
                <button 
                    onClick={() => handleLogin(USER_ROLES.EMPLOYEE)} 
                    className="w-full py-3 px-4 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition duration-300 transform hover:shadow-xl"
                >
                    Войти как Сотрудник ({USER_ROLES.EMPLOYEE})
                </button>
                <button 
                    onClick={() => handleLogin(USER_ROLES.CLIENT)} 
                    className="w-full py-3 px-4 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transition duration-300 transform hover:shadow-xl"
                >
                    Войти как Клиент ({USER_ROLES.CLIENT})
                </button>
            </div>

            <div className="mt-8 text-center">
                <p className="text-sm text-gray-600">
                    Нет аккаунта? <Link to={PATHS.REGISTER} className="text-indigo-600 hover:text-indigo-800 font-medium">Зарегистрироваться</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;