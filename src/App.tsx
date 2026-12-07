import React, { useState } from 'react';
import { Footer } from './components/Footer';
import { AppRoute, Header } from './components/Header';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ArchitectureExplorerPage } from './pages/ArchitectureExplorerPage';
import { AssistantPage } from './pages/AssistantPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { HomePage } from './pages/HomePage';
import { InscriptionLibraryPage } from './pages/InscriptionLibraryPage';
import { MapExplorerPage } from './pages/MapExplorerPage';
import { TempleDetailPage } from './pages/TempleDetailPage';

export default function App() {
  const [route, setRoute] = useState<AppRoute>({ page: 'home' });

  const handleNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LanguageProvider>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-[#FBF8F2]">
          <Header currentPage={route.page} onNavigate={handleNavigate} />

          <main className="flex-1">
            {route.page === 'home' && <HomePage onNavigate={handleNavigate} />}
            {route.page === 'explore' && (
              <ExplorerPage
                initialQuery={route.initialQuery}
                initialState={route.initialState}
                initialDynasty={route.initialDynasty}
                initialStyle={route.initialStyle}
                onNavigate={handleNavigate}
              />
            )}
            {route.page === 'temple' && (
              <TempleDetailPage slug={route.slug} onNavigate={handleNavigate} />
            )}
            {route.page === 'map' && <MapExplorerPage onNavigate={handleNavigate} />}
            {route.page === 'architecture' && (
              <ArchitectureExplorerPage onNavigate={handleNavigate} />
            )}
            {route.page === 'inscriptions' && (
              <InscriptionLibraryPage onNavigate={handleNavigate} />
            )}
            {route.page === 'assistant' && (
              <AssistantPage initialTempleId={route.templeId} onNavigate={handleNavigate} />
            )}
            {route.page === 'admin' && <AdminDashboardPage />}
          </main>

          <Footer onNavigate={handleNavigate} />
        </div>
      </AuthProvider>
    </LanguageProvider>
  );
}
