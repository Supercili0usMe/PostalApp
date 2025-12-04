import React from 'react';
import { Link } from 'react-router-dom';
import { PATHS } from '../utils/constants';

const NotFound = () => {
    return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
            <h1 className="text-9xl font-extrabold text-gray-700 tracking-widest">404</h1>
            <div className="bg-red-600 px-2 text-sm rounded rotate-12 absolute text-white">
                Страница не найдена
            </div>
            <p className="mt-5 text-gray-600">Извините, мы не можем найти эту страницу.</p>
            <Link
                to={PATHS.HOME}
                className="mt-6 inline-block px-6 py-3 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition duration-150 shadow-md"
            >
                На главную
            </Link>
        </div>
    );
};

export default NotFound;