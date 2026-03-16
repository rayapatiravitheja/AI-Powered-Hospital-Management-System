import React from 'react';
import { LogOut, Search, UserCircle, Menu } from 'lucide-react';
import useStore from '../store/useStore';

const TopBar = ({ onMenuClick }) => {
  const { role, username, logout } = useStore();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="h-16 sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
          className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 text-slate-700"
        >
          <Menu size={18} />
        </button>

        <div className="hidden md:flex items-center gap-2 h-10 w-[420px] rounded-2xl bg-slate-50 ring-1 ring-slate-200 px-3">
          <Search size={16} className="text-slate-400" />
          <input
            className="w-full bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
            placeholder="Search patients, bills, appointments..."
          />
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <div className="flex items-center gap-3 rounded-2xl bg-white ring-1 ring-slate-200 px-3 py-2 shadow-sm">
            <div className="h-9 w-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
              <UserCircle size={20} />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-900">{username}</div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-700">{role}</div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="h-10 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 text-sm font-semibold text-white
              shadow-sm hover:bg-slate-800 active:scale-[0.99] transition"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
