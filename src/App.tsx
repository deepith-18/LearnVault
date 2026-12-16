import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { AppProvider } from '@/context/AppContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { ToastContainer } from '@/components/common/ToastContainer';
import { CommandPalette } from '@/components/common/CommandPalette';
import { QuickSaveModal } from '@/components/capture/QuickSaveModal';

// Standard React Pages
import DashboardPage from '@/pages/Dashboard';
import LibraryPage from '@/pages/Library';
import CollectionsPage from '@/pages/Collections';
import PlannerPage from '@/pages/Planner';
import NotesPage from '@/pages/Notes';
import ReviewPage from '@/pages/Review';
import AnalyticsPage from '@/pages/Analytics';
import KnowledgeGraphPage from '@/pages/KnowledgeGraph';
import SettingsPage from '@/pages/Settings';
import QuickSavePage from '@/pages/QuickSave';
import MobileCapturePage from '@/pages/MobileCapture';

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <ThemeProvider>
      <AppProvider>
        <BrowserRouter>
          <div className="flex h-[100dvh] w-screen overflow-hidden bg-background text-foreground select-none">
            {/* Desktop Sidebar */}
            <div className="hidden md:block h-full flex-shrink-0">
              <Sidebar />
            </div>

            {/* Mobile Drawer Sidebar */}
            {isMobileMenuOpen && (
              <div className="fixed inset-0 z-50 flex md:hidden">
                <div
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                  onClick={() => setIsMobileMenuOpen(false)}
                />
                <div className="relative z-10 w-64 h-full">
                  <Sidebar onClose={() => setIsMobileMenuOpen(false)} />
                </div>
              </div>
            )}

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              <Header onMenuClick={() => setIsMobileMenuOpen(true)} />
              <main className="flex-1 overflow-y-auto p-3.5 sm:p-5 md:p-8 pb-24 md:pb-8 bg-slate-50/80 dark:bg-charcoal-950/40">
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/library" element={<LibraryPage />} />
                  <Route path="/collections" element={<CollectionsPage />} />
                  <Route path="/planner" element={<PlannerPage />} />
                  <Route path="/notes" element={<NotesPage />} />
                  <Route path="/review" element={<ReviewPage />} />
                  <Route path="/graph" element={<KnowledgeGraphPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/quick-save" element={<QuickSavePage />} />
                  <Route path="/capture" element={<MobileCapturePage />} />
                </Routes>
              </main>
            </div>

            {/* Mobile Bottom Navigation */}
            <MobileBottomNav />

            {/* Global Modals & Notifications */}
            <CommandPalette />
            <QuickSaveModal />
            <ToastContainer />
          </div>
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
}
