import React, { createContext, useState } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); // Lưu thông tin user (bao gồm cả role)

    return (
        <AuthContext.Provider
            value={{
                user,
                login: (userData) => {
                    setUser(userData);
                },
                logout: () => {
                    setUser(null);
                }
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

