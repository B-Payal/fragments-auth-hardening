import { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);

        setUser({
          id: decoded.userId,
          role: decoded.role,
        });

        setRole(decoded.role);
      } catch (err) {
        console.error('Invalid token');
        logout();
      }
    }
  }, [token]);

  const login = (data) => {
    localStorage.setItem('token', data.token);

    setToken(data.token);

    const decoded = jwtDecode(data.token);

    setUser({
      id: decoded.userId,
      role: decoded.role,
    });

    setRole(decoded.role);
  };

  const logout = () => {
    localStorage.removeItem('token');

    setToken(null);
    setRole(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);