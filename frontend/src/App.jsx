import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import NewOnboarding from './pages/NewOnboarding';
import Details from './pages/Details';

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return (
          <Dashboard
            setPage={setPage}
            setSelectedRequestId={setSelectedRequestId}
            addToast={addToast}
          />
        );
      case 'new':
        return (
          <NewOnboarding
            setPage={setPage}
            setSelectedRequestId={setSelectedRequestId}
            addToast={addToast}
          />
        );
      case 'details':
        return (
          <Details
            requestId={selectedRequestId}
            setPage={setPage}
            addToast={addToast}
          />
        );
      default:
        return (
          <Dashboard
            setPage={setPage}
            setSelectedRequestId={setSelectedRequestId}
            addToast={addToast}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Navigation */}
      <Navbar page={page} setPage={setPage} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col py-6">
        {renderPage()}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800/80 py-4.5 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4">
          Integrtr Onboarding Platform &copy; {new Date().getFullYear()} &middot; Built for Hackathon
        </div>
      </footer>

      {/* Toasts list */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}
