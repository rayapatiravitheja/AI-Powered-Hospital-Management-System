import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  UserPlus,
  Stethoscope,
  Receipt,
  Shield,
  UserCircle,
  Activity,
  Pill,
  FileText,
  CalendarDays
} from 'lucide-react';
import useStore from '../store/useStore';

const Navbar = ({ mobile = false, isOpen = false, onNavigate }) => {
  const location = useLocation();
  const { role, isAuthenticated } = useStore();

  if (!isAuthenticated) return null;
  if (location.pathname === '/login' || location.pathname === '/display' || location.pathname === '/portal') return null;

  const currentRole = role || 'receptionist';

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['admin', 'receptionist', 'doctor'] },
    { name: 'Home', path: '/', icon: LayoutDashboard, roles: ['pharmacist'] },
    { name: 'Portal Home', path: '/portal', icon: UserCircle, roles: ['patient'] },
    { name: 'Register', path: '/register', icon: UserPlus, roles: ['admin', 'receptionist'] },
    { name: 'Doctors', path: '/doctors', icon: Stethoscope, roles: ['admin', 'receptionist'] },
    { name: 'EHR', path: '/ehr', icon: FileText, roles: ['admin', 'receptionist', 'doctor'] },
    { name: 'Appointments', path: '/appointments', icon: CalendarDays, roles: ['admin', 'receptionist'] },
    { name: 'Billing', path: '/billing', icon: Receipt, roles: ['admin', 'pharmacist', 'receptionist'] },
    { name: 'Pharmacy', path: '/pharmacy', icon: Pill, roles: ['admin', 'pharmacist'] },
    { name: 'Facilities', path: '/facilities', icon: Activity, roles: ['admin', 'receptionist', 'doctor', 'pharmacist'] },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(currentRole));

  const RoleIcon =
    currentRole === 'admin'
      ? Shield
      : currentRole === 'doctor'
        ? Stethoscope
        : currentRole === 'pharmacist'
          ? Pill
          : UserCircle;

  const asideClass = mobile
    ? [
      'fixed left-0 top-0 h-screen w-72 z-50 flex flex-col lg:hidden',
      'bg-slate-950 text-slate-200 border-r border-slate-800/70 shadow-sm',
      'transition-transform duration-300',
      isOpen ? 'translate-x-0' : '-translate-x-full'
    ].join(' ')
    : [
      'fixed left-0 top-0 h-screen w-72 z-50 hidden lg:flex flex-col',
      'bg-slate-950 text-slate-200 border-r border-slate-800/70 shadow-sm'
    ].join(' ');

  return (
    <aside className={asideClass}>
      <div className="px-6 pt-6">
        <div className="flex items-center gap-3 rounded-2xl px-3 py-3 bg-white/5 ring-1 ring-white/10">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-sm">
            <Stethoscope size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight text-white leading-tight">HQMS AI</div>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400 truncate">
                Clinical Ops Suite
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl px-4 py-3 bg-white/5 ring-1 ring-white/10 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-slate-900/60 ring-1 ring-white/10 flex items-center justify-center">
            <RoleIcon size={16} className="text-sky-300" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 truncate">
              {currentRole}
            </div>
            <div className="text-[11px] text-slate-500 truncate">Authorized session</div>
          </div>
        </div>
      </div>

      <div className="mt-5 px-3 flex-1 overflow-y-auto no-scrollbar">
        <nav className="flex flex-col gap-1.5">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.path === '/'
              ? location.pathname === '/'
              : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={onNavigate}
                className={[
                  'group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition',
                  isActive
                    ? 'bg-white/10 text-white ring-1 ring-white/10'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                ].join(' ')}
              >
                <span
                  className={[
                    'absolute left-1 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full transition',
                    isActive ? 'bg-sky-400' : 'bg-transparent group-hover:bg-white/20'
                  ].join(' ')}
                />

                <Icon
                  size={18}
                  className={[
                    'transition',
                    isActive ? 'text-sky-300' : 'text-slate-400 group-hover:text-sky-300'
                  ].join(' ')}
                />
                <span className="font-medium tracking-tight">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="px-6 py-5 border-t border-slate-800/70 bg-slate-950">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-slate-500">
          <span>Last sync</span>
          <span className="text-emerald-400/80">Success</span>
        </div>
        <div className="mt-2 text-xs font-mono text-slate-400">
          {new Date().toLocaleString('en-US', {
            hour12: false,
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>

        <div className="mt-4 rounded-2xl bg-white/5 ring-1 ring-white/10 px-4 py-3 text-center">
          <p className="text-[10px] text-slate-500">
            Built for <span className="text-sky-300/90 font-semibold">HQMS</span>
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Navbar;
