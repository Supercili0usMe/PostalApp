import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
// ИМПОРТ СТИЛЕЙ: Это исправляет проблему с Tailwind
import './index.css'; 

// === ЗАГЛУШКА AuthProvider ===
// Поскольку в вашем коде main.jsx используется AuthProvider, 
// но сам файл context/AuthContext.jsx не предоставлен, 
// мы используем временный компонент, чтобы не было ошибок.
// В дальнейшем этот код нужно будет заменить на реальный AuthProvider.
const AuthProvider = ({ children }) => {
    // В реальном приложении здесь будет логика авторизации
    return <>{children}</>;
};
// =============================


ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        {/* BrowserRouter необходим для работы роутинга */}
        <BrowserRouter>
            {/* AuthProvider оборачивает все приложение для доступа к состоянию пользователя */}
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>,
);