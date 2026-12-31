import { Component, Suspense, lazy } from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { ErrorState, PageLoader } from './components/States';

// Route-level code splitting: the home page does not download the reader,
// guidance engine, or any chapter data until it is needed.
const Home = lazy(() => import('./pages/Home'));
const Reader = lazy(() => import('./pages/Reader'));
const Chapter = lazy(() => import('./pages/Chapter'));
const Verse = lazy(() => import('./pages/Verse'));
const Guidance = lazy(() => import('./pages/Guidance'));
const Discover = lazy(() => import('./pages/Discover'));
const Themes = lazy(() => import('./pages/Themes'));
const ThemeDetail = lazy(() => import('./pages/ThemeDetail'));
const Saved = lazy(() => import('./pages/Saved'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));

interface ErrorBoundaryState {
  hasError: boolean;
}

/** Catches unexpected render errors so a broken page never leaves a blank screen. */
class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-2xl px-5 py-20 sm:px-8">
          <ErrorState
            title="Something went wrong"
            message="Sāra hit an unexpected error while showing this page. Reloading usually fixes it; your bookmarks and progress are safe in this browser."
            onRetry={() => window.location.reload()}
          />
        </div>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-contrast"
        >
          Skip to content
        </a>
        <Header />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          {/* Keyed by path so navigating away from an error resets the boundary. */}
          <AppErrorBoundary key={location.pathname}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/read" element={<Reader />} />
                <Route path="/read/:chapter" element={<Chapter />} />
                <Route path="/read/:chapter/:verse" element={<Verse />} />
                <Route path="/guidance" element={<Guidance />} />
                <Route path="/discover" element={<Discover />} />
                <Route path="/themes" element={<Themes />} />
                <Route path="/themes/:slug" element={<ThemeDetail />} />
                <Route path="/saved" element={<Saved />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </AppErrorBoundary>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default function App() {
  // Vite's BASE_URL ends with a slash ("/repo/"); React Router wants "/repo" (or nothing for root).
  const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || undefined;
  return (
    <BrowserRouter basename={basename}>
      <AppShell />
    </BrowserRouter>
  );
}
