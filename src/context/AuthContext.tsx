import { createContext, useContext, useState, type ReactNode } from 'react';
interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: 'admin' | 'user';
}

interface AuthContextType {
  user: Usuario | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USUARIOS_PRUEBA = [
  { id: 1, nombre: 'Administrador', email: 'admin@biblioteca.com', password: 'admin123', rol: 'admin' as const },
  { id: 2, nombre: 'Usuario', email: 'user@biblioteca.com', password: 'user123', rol: 'user' as const },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));

  const login = async (email: string, password: string) => {
    const encontrado = USUARIOS_PRUEBA.find(
      (u) => u.email === email && u.password === password
    );

    if (!encontrado) {
      throw new Error('Credenciales inválidas');
    }

    const { password: _pw, ...usuario } = encontrado;
    const fakeToken = `fake-jwt-${usuario.id}-${Date.now()}`;

    setUser(usuario);
    setToken(fakeToken);
    localStorage.setItem('user', JSON.stringify(usuario));
    localStorage.setItem('token', fakeToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}