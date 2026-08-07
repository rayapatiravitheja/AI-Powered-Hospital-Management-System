import React, { Suspense, lazy, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import TopBar from './components/TopBar';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';

import useStore from './store/useStore';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Login = lazy(() => import('./pages/Login'));
const RegisterPatient = lazy(() => import('./pages/RegisterPatient'));
const Doctors = lazy(() => import('./pages/Doctors'));
const Billing = lazy(() => import('./pages/Billing'));
const Display = lazy(() => import('./pages/Display'));
const Facilities = lazy(() => import('./pages/Facilities'));
const Pharmacy = lazy(() => import('./pages/Pharmacy'));
const PatientPortal = lazy(() => import('./pages/PatientPortal'));
const EHR = lazy(() => import('./pages/EHR'));
const Appointments = lazy(() => import('./pages/Appointments'));
const PharmacistHome = lazy(() => import('./pages/PharmacistHome'));
const Landing = lazy(() => import('./pages/Landing'));

const RouteLoader = () => (
  <div className="min-h-[30vh] flex items-center justify-center text-sm font-semibold text-slate-500">
    Loading...
  </div>
);

const AppContent = () => {
  const location = useLocation();
  const { isAuthenticated, role } = useStore();
  // Track the pathname at which the nav was opened.
  // The nav is derived as open only when both the flag is true AND we're still on the same route.
  const [mobileNavState, setMobileNavState] = useState({ open: false, pathname: '' });
  const isMobileNavOpen = mobileNavState.open && mobileNavState.pathname === location.pathname;

  const isPharmacist = role === 'pharmacist';
  const isDoctor = role === 'doctor';

  const isDisplayPage = location.pathname === '/display';
  const isLoginPage = location.pathname === '/login';

  if (isDisplayPage) {
    return (
      <Suspense fallback={<RouteLoader />}>
        <Display />
      </Suspense>
    );
  }

  const isLandingPage = location.pathname === '/' && !isAuthenticated;
  const showShell = isAuthenticated && !isLoginPage && !isLandingPage;

  return (
    <div className="min-h-screen flex overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100">
      {showShell && <Navbar />}
      {showShell && <Navbar mobile isOpen={isMobileNavOpen} onNavigate={() => setMobileNavState({ open: false, pathname: '' })} />}
      {showShell && isMobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileNavState({ open: false, pathname: '' })}
          className="fixed inset-0 z-40 bg-slate-900/45 lg:hidden"
        />
      )}

      <div
        className={[
          'flex-1 min-w-0 flex flex-col min-h-screen',
          showShell ? 'lg:ml-72' : ''
        ].join(' ')}
      >
        {showShell && <TopBar onMenuClick={() => setMobileNavState({ open: true, pathname: location.pathname })} />}

        <main className={showShell ? 'flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8' : 'flex-1 min-h-0'}>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />

              <Route
                path="/"
                element={
                  isAuthenticated ? (
                    role === 'patient' ? (
                      <Navigate to="/portal" />
                    ) : isPharmacist ? (
                      <PharmacistHome />
                    ) : (
                      <Dashboard />
                    )
                  ) : (
                    <Landing />
                  )
                }
              />

              <Route path="/register" element={isAuthenticated ? <RegisterPatient /> : <Navigate to="/login" />} />

              <Route
                path="/doctors"
                element={isAuthenticated ? (isPharmacist ? <Navigate to="/" /> : <Doctors />) : <Navigate to="/login" />}
              />

              <Route path="/billing" element={isAuthenticated ? <Billing /> : <Navigate to="/login" />} />

              <Route path="/facilities" element={isAuthenticated ? <Facilities /> : <Navigate to="/login" />} />

              <Route path="/pharmacy" element={isAuthenticated ? <Pharmacy /> : <Navigate to="/login" />} />

              <Route
                path="/ehr"
                element={isAuthenticated ? (isPharmacist ? <Navigate to="/" /> : <EHR />) : <Navigate to="/login" />}
              />

              <Route
                path="/appointments"
                element={
                  isAuthenticated ? ((isPharmacist || isDoctor) ? <Navigate to="/" /> : <Appointments />) : <Navigate to="/login" />
                }
              />

              <Route path="/portal" element={isAuthenticated ? <PatientPortal /> : <Navigate to="/login" />} />

              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Suspense>
        </main>

        {showShell && <Chatbot />}
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <AppContent />
    </Router>
  );
}

export default App;
