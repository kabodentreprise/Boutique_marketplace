import React, { createContext, useState, useContext, useCallback } from 'react';

export const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const addNotification = useCallback((message, type = 'success', duration = 3000) => {
        const id = Date.now() + Math.random();
        const notification = {
            id,
            message,
            type, // success, error, warning, info
            duration
        };

        setNotifications(prev => [...prev, notification]);

        // Auto-remove after duration
        setTimeout(() => {
            removeNotification(id);
        }, duration);

        return id;
    }, []);

    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(notif => notif.id !== id));
    }, []);

    const clearAll = useCallback(() => {
        setNotifications([]);
    }, []);

    const value = {
        notifications,
        addNotification,
        removeNotification,
        clearAll,
        // Convenience methods
        success: (message, duration) => addNotification(message, 'success', duration),
        error: (message, duration) => addNotification(message, 'error', duration),
        warning: (message, duration) => addNotification(message, 'warning', duration),
        info: (message, duration) => addNotification(message, 'info', duration),
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};

