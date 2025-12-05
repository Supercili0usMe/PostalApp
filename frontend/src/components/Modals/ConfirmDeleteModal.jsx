import React, { useState } from 'react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import LoadingSpinner from '../UI/LoadingSpinner';

const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm, title, message, loading = false }) => {
    const handleConfirm = async () => {
        try {
            await onConfirm();
            onClose();
        } catch (error) {
            // Ошибка уже обработана в родительском компоненте
            console.error('Delete confirmation error:', error);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title || 'Подтверждение удаления'}
            size="sm"
            showCloseButton={!loading}
            closeOnBackdropClick={!loading}
        >
            <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                    <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                </div>

                <p className="text-gray-700 dark:text-gray-300 mb-6">
                    {message || 'Вы уверены, что хотите удалить этот элемент? Это действие нельзя отменить.'}
                </p>

                <div className="flex justify-center space-x-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Отмена
                    </Button>
                    <Button
                        type="button"
                        variant="danger"
                        onClick={handleConfirm}
                        loading={loading}
                        disabled={loading}
                    >
                        Удалить
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmDeleteModal;
