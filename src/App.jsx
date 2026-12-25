import { HashRouter, NavLink, Link, Routes, Route } from 'react-router-dom';
import { AppProvider, useApp } from './state.jsx';
import { useTitle } from './hooks.js';

import Guide from './pages/Guide.jsx';
import Detail from './pages/Detail.jsx';
import Team from './pages/Team.jsx';
import Compare from './pages/Compare.jsx';
import Quiz from './pages/Quiz.jsx';

function Missing() {
  useTitle('Page not found');

  return (
    <section className="panel">
      <h1>Page not found</h1>
      <p>This route does not exist.</p>
      <Link to="/">Return to field guide</Link>
    </section>
  );
}

function Shell() {
  const { team, theme, setTheme } = useApp();

  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={e => {
          e.preventDefault();
          document.getElementById('main-content').focus();
        }}
      >
        Skip to content
      </a>

      <header className="site-header">
        <div className="shell header-inner">

          <Link to="/" className="brand">
            <span>
              POKÉDEX <small>FIELD GUIDE</small>
            </span>
          </Link>

          <nav aria-label="Main navigation">
            <NavLink to="/" end>
              Field guide
            </NavLink>

            <NavLink to="/team">
              Team <span className="nav-count">{team.length}/6</span>
            </NavLink>

            <NavLink to="/compare">
              Compare
            </NavLink>

            <NavLink to="/quiz">
              Quiz
            </NavLink>
          </nav>

          <button
            className="theme-toggle"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={
              theme === 'dark'
                ? 'Switch to light theme'
                : 'Switch to dark theme'
            }
          >
            {theme === 'dark' ? '☀ Light' : '☾ Dark'}
          </button>

        </div>
      </header>

      <main
        className="shell main"
        id="main-content"
        tabIndex={-1}
      >
        <Routes>
          <Route path="/" element={<Guide />} />
          <Route path="/pokemon/:id" element={<Detail />} />
          <Route path="/team" element={<Team />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>

      <footer className="shell footer">
        Made with love by Amirul :)
      </footer>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </AppProvider>
  );
}