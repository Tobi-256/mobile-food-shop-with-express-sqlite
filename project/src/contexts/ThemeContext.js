import React, { createContext, useState } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [isDarkMode, setIsDarkMode] = useState(false);

    const theme = {
        isDarkMode,
        colors: {
            background: isDarkMode ? '#121212' : '#f5f5f5',
            card: isDarkMode ? '#1e1e1e' : '#ffffff',
            text: isDarkMode ? '#ffffff' : '#000000',
            primary: isDarkMode ? 'tomato' : 'royalblue',
            border: isDarkMode ? '#272727' : '#cccccc',
        },
        toggleTheme: () => setIsDarkMode(!isDarkMode),
    };

    return (
        <ThemeContext.Provider value={theme}>
            {children}
        </ThemeContext.Provider>
    );
};