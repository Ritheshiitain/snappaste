import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'sonner';
import Navbar from '@/components/Navbar';

// Lazy-load pages for code splitting
const Home         = lazy(() => import('@/pages/Home'));
const PasteView    = lazy(() => import('@/pages/PasteView'));
const Browse       = lazy(() => import('@/pages/Browse'));
const StrangersMap = lazy(() => import('@/pages/StrangersMap'));
const NotFound     = lazy(() => import('@/pages/NotFound'));

const PageFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-8 h-8 rounded-full border-2 border-brand-accent border-t-transparent animate-spin" />
  </div>
);

/** Inner component so useLocation is available inside BrowserRouter */
const AppRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<PageFallback />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/"          element={<Home />} />
          <Route path="/paste/:id" element={<PasteView />} />
          <Route path="/browse"    element={<Browse />} />
          <Route path="/strangers" element={<StrangersMap />} />
          <Route path="*"          element={<NotFound />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
};

const App: React.FC = () => (
  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    {/* Sonner toasts — dark theme, top-right */}
    <Toaster
      position="top-right"
      theme="dark"
      richColors
      toastOptions={{
        style: {
          background: '#1E293B',
          border: '1px solid #334155',
          color: '#F8FAFC',
          fontFamily: '"IBM Plex Sans", sans-serif',
        },
      }}
    />
    <Navbar />
    <main>
      <AppRoutes />
    </main>
  </BrowserRouter>
);

export default App;
