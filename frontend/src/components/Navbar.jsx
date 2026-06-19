import React from 'react';

export default function Navbar({ page, setPage }) {
  return (
    <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setPage('dashboard')}>
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
              <span className="font-extrabold text-white text-base tracking-wider font-mono">I</span>
            </div>
            <div>
              <span className="text-xl font-bold text-white tracking-tight">Integrtr</span>
              <span className="text-[10px] block text-slate-500 font-mono -mt-1 font-semibold">Reliable Onboarding</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex space-x-4">
            <button
              onClick={() => setPage('dashboard')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                page === 'dashboard' || page === 'details'
                  ? 'bg-slate-800 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setPage('new')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                page === 'new'
                  ? 'bg-slate-800 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              + New Onboarding
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
