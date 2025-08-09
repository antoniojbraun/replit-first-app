import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { auth, db } from '../services/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [theme, setThemeState] = useState<Theme>(() => {
    // Inicializar com valor do localStorage ou 'light' como fallback
    const stored = localStorage.getItem('theme') as Theme;
    return stored === 'dark' || stored === 'light' ? stored : 'light';
  });

  // Aplicar classe no document.documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Carregar preferência do Firestore quando usuário estiver autenticado
  useEffect(() => {
    if (!user?.uid) return;

    const loadUserTheme = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const serverTheme = userData.theme;
          
          // Se existe tema no servidor e é diferente do local, usar o do servidor
          if ((serverTheme === 'light' || serverTheme === 'dark') && serverTheme !== theme) {
            setThemeState(serverTheme);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar tema do usuário:', error);
      }
    };

    loadUserTheme();
  }, [user?.uid, theme]);

  // Salvar no Firestore quando tema mudar (com debounce)
  useEffect(() => {
    if (!user?.uid) return;

    const saveTimer = setTimeout(async () => {
      try {
        await setDoc(doc(db, 'users', user.uid), { theme }, { merge: true });
        console.log('[ThemeProvider] Tema salvo no Firestore:', theme);
      } catch (error) {
        console.error('Erro ao salvar tema no Firestore:', error);
      }
    }, 300); // Debounce de 300ms

    return () => clearTimeout(saveTimer);
  }, [theme, user?.uid]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const toggleTheme = () => {
    setThemeState(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const contextValue: ThemeContextType = {
    theme,
    setTheme,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme deve ser usado dentro de um ThemeProvider');
  }
  return context;
}