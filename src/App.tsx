import { lazy, Suspense, useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppNav } from './components/AppNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SiteFooter } from './components/SiteFooter';
import { ToastProvider } from './components/Toast';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { ToolPage } from './pages/ToolPage';
import { getFavorites, getRecentTools, recordRecentTool, toggleFavoriteSlug } from './storage/prefs';

const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((mod) => ({ default: mod.SettingsPage }))
);

function ShellLayout() {
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => getFavorites());
  const [recentSlugs, setRecentSlugs] = useState<string[]>(() => getRecentTools());

  const handleToggleFavorite = useCallback((slug: string) => {
    setFavorites(toggleFavoriteSlug(slug));
  }, []);

  const handleVisitTool = useCallback((slug: string) => {
    setRecentSlugs(recordRecentTool(slug));
  }, []);

  const handleDataChanged = useCallback(() => {
    setFavorites(getFavorites());
    setRecentSlugs(getRecentTools());
  }, []);

  return (
    <div className="relative min-h-dvh text-slate-900">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(155deg,#e0f2fe_0%,#ede9fe_52%,#fce7f3_100%)]"
      />

      <AppNav searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <OfflineIndicator />

      <main className="main-bottom-pad mx-auto w-full max-w-2xl px-4 pt-2 sm:max-w-3xl sm:px-6 sm:pt-6 lg:max-w-5xl lg:px-8">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                favorites={favorites}
                recentSlugs={recentSlugs}
                onToggleFavorite={handleToggleFavorite}
              />
            }
          />
          <Route
            path="/favorites"
            element={
              <FavoritesPage
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                favorites={favorites}
                recentSlugs={recentSlugs}
                onToggleFavorite={handleToggleFavorite}
              />
            }
          />
          <Route
            path="/settings"
            element={
              <Suspense
                fallback={
                  <div className="rounded-3xl border border-white/80 bg-white/85 p-6 text-sm text-slate-500 shadow-sm">
                    Loading settings…
                  </div>
                }
              >
                <SettingsPage onDataChanged={handleDataChanged} />
              </Suspense>
            }
          />
          <Route
            path="/tool/:slug"
            element={
              <ToolPage
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onVisitTool={handleVisitTool}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <SiteFooter />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ShellLayout />
      </ToastProvider>
    </BrowserRouter>
  );
}
