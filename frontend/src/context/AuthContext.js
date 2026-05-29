import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('remitflow_token'));

  useEffect(() => {
    const savedToken = localStorage.getItem('remitflow_token');
    const savedUser = localStorage.getItem('remitflow_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = (authData) => {
    setToken(authData.token);
    setUser({ email: authData.email, fullName: authData.fullName });
    localStorage.setItem('remitflow_token', authData.token);
    localStorage.setItem('remitflow_user', JSON.stringify({
      email: authData.email,
      fullName: authData.fullName
    }));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('remitflow_token');
    localStorage.removeItem('remitflow_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
