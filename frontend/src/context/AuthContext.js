import { createContext, useContext, useMemo, useState } from 'react';

const KEY = 'ss.user';
const AuthContext = createContext(null);

const savedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(savedUser);

  const value = useMemo(
    () => ({
      user,
      signIn: (next) => {
        localStorage.setItem(KEY, JSON.stringify(next));
        setUser(next);
      },
      signOut: () => {
        localStorage.removeItem(KEY);
        setUser(null);
      },
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
