import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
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
  
  // 1) Fonte imediata: localStorage
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = localStorage.getItem('theme') as Theme;
    console.log('[Theme] load from localStorage:', stored);
    return stored === 'dark' || stored === 'light' ? stored : 'light';
  });

  // Flags para evitar corrida e StrictMode duplicado
  const serverAppliedRef = useRef(false);     // já aplicou valor do servidor nesta sessão?
  const userOverrodeRef = useRef(false);      // usuário já clicou no toggle?
  const didMountRef = useRef(false);          // previne efeitos duplicados em dev

  // 2) Aplica classe no <html> e persiste local
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
    console.log('[Theme] applied to DOM and localStorage:', theme);
  }, [theme]);

  // 3) Ler do Firestore UMA ÚNICA VEZ, somente se usuário NÃO interagiu
  useEffect(() => {
    if (didMountRef.current) return; // evita duplicação do StrictMode
    didMountRef.current = true;

    const u = user;
    if (!u?.uid) return; // sem usuário, fica só no localStorage

    (async () => {
      try {
        const snap = await getDoc(doc(db, 'users', u.uid));
        const srv = snap.exists() ? (snap.data() as any).theme : null;
        console.log('[Theme] load from Firestore:', srv);
        
        if (!userOverrodeRef.current && (srv === 'light' || srv === 'dark')) {
          setThemeState(srv);
          serverAppliedRef.current = true;
          console.log('[Theme] applied from server:', srv);
        }
      } catch (e) {
        console.warn('[Theme] failed to load from server', e);
      }
    })();
  }, [user?.uid]);

  // 4) Gravar no Firestore com debounce APÓS mudança do tema (se logado)
  useEffect(() => {
    const u = user;
    if (!u?.uid) return;
    
    const t = setTimeout(async () => {
      try {
        await setDoc(doc(db, 'users', u.uid), { theme }, { merge: true });
        console.log('[Theme] saved to Firestore:', theme);
      } catch (e) {
        console.warn('[Theme] failed to persist on server', e);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [theme, user?.uid]);

  const setTheme = (t: Theme) => {
    userOverrodeRef.current = true;
    console.log('[Theme] user set theme:', t);
    setThemeState(t);
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    userOverrodeRef.current = true;
    console.log('[Theme] user toggled ->', nextTheme);
    setThemeState(nextTheme);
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