import React, { createContext, useContext, useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (pb.authStore.isValid) {
            setCurrentUser(pb.authStore.model);
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const authData = await pb.collection('users').authWithPassword(email, password);
        setCurrentUser(authData.record);
        return authData.record;
    };

    const signup = async (email, password, role, additionalData = {}) => {
        const data = {
            email,
            password,
            passwordConfirm: password,
            role,
            firstLogin: true,
            ...additionalData
        };
        const record = await pb.collection('users').create(data);
        return record;
    };

    const logout = () => {
        pb.authStore.clear();
        setCurrentUser(null);
    };

    const updateFirstLogin = async () => {
        if (currentUser && currentUser.firstLogin) {
            await pb.collection('users').update(currentUser.id, { firstLogin: false }, { $autoCancel: false });
            setCurrentUser({ ...currentUser, firstLogin: false });
        }
    };

    return (
        <AuthContext.Provider value={{ currentUser, loading, login, signup, logout, updateFirstLogin }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};