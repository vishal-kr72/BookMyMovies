// ==================== Auth Context ====================
const { createContext, useContext, useState, useEffect, useCallback } = React;

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('bmm_token');
    const savedUser = localStorage.getItem('bmm_user');
    if (token && savedUser) {
      try { setUser(JSON.parse(savedUser)); } catch(e) { clearAuth(); }
    }
    setLoading(false);
  }, []);

  const clearAuth = () => {
    localStorage.removeItem('bmm_token');
    localStorage.removeItem('bmm_user');
    setUser(null);
  };

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password });
    const authData = res.data;
    localStorage.setItem('bmm_token', authData.token);
    const u = { name: authData.name, email: authData.email, role: authData.role };
    localStorage.setItem('bmm_user', JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (name, email, password, phone) => {
    const res = await authAPI.register({ name, email, password, phone });
    const authData = res.data;
    localStorage.setItem('bmm_token', authData.token);
    const u = { name: authData.name, email: authData.email, role: authData.role };
    localStorage.setItem('bmm_user', JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => { clearAuth(); }, []);

  const isAdmin = user?.role === 'ROLE_ADMIN';

  return React.createElement(AuthContext.Provider, {
    value: { user, loading, login, register, logout, isAdmin }
  }, children);
}

function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}

window.AuthProvider = AuthProvider;
window.useAuth = useAuth;
window.AuthContext = AuthContext;
