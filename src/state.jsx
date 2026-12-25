import {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

const AppContext = createContext(null);

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function useStored(key, initial) {
  const [value, set] = useState(
    () => read(key, initial)
  );

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);

  return [value, set];
}

export function AppProvider({ children }) {
  const [team, setTeam] = useStored(
    'pokedex.team.v1',
    []
  );

  const [theme, setTheme] = useStored(
    'pokedex.theme.v1',
    matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  );

  const [best, setBest] = useStored(
    'pokedex.quiz.best.v1',
    0
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggle(p) {
    setTeam(old =>
      old.some(x => x.id === p.id)
        ? old.filter(x => x.id !== p.id)
        : old.length < 6
          ? [...old, p]
          : old
    );
  }

  return (
    <AppContext.Provider
      value={{
        team,
        toggle,
        clear: () => setTeam([]),
        theme,
        setTheme,
        best,
        setBest
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);