// frontend/src/pages/Auth/Register.jsx
import React from 'react';

const Register = () => {
    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-xl rounded-xl">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Регистрация</h2>
            <div className="p-8 border-2 border-dashed border-indigo-300 rounded-lg bg-indigo-50">
                <p className="text-center text-indigo-700 font-medium">
                    Здесь будет форма для регистрации нового клиента.
                </p>
            </div>
            {/* Кнопка "назад" для удобства навигации */}
            <div className="mt-6 text-center">
                <a href="/auth/login" className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                    Уже есть аккаунт? Войти
                </a>
            </div>
        </div>
    );
};

export default Register;