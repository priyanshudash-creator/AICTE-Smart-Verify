import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import Logo from '../common/Logo';
import PrototypeBanner from '../common/PrototypeBanner';
import { useAuth, getDefaultRouteForRole } from '../../context/AuthContext';

const PUBLIC_NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/approval-process', label: 'Approval Process' },
  { to: '/guidelines', label: 'Guidelines' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#334155]">
      <PrototypeBanner />

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0" onClick={() => setMobileMenuOpen(false)}>
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-[#2563EB]'
                      : 'text-[#334155] hover:bg-slate-100 hover:text-[#102A43]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate(getDefaultRouteForRole(currentUser.role))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
              >
                Go to Portal <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#102A43] border border-slate-300 hover:bg-slate-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-[#102A43] text-white hover:bg-[#1E3A5F] transition-colors shadow-sm"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1 shadow-md">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-blue-50 text-[#2563EB]' : 'text-[#334155] hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(getDefaultRouteForRole(currentUser.role));
                  }}
                  className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium"
                >
                  Open Dashboard ({currentUser.role})
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2 rounded-lg border border-slate-300 text-sm font-medium text-[#102A43]"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2 rounded-lg bg-[#102A43] text-white text-sm font-medium"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#102A43] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Logo dark />
            <p className="text-xs leading-relaxed text-slate-300">
              AICTE SmartVerify is a frontend UI/UX prototype demonstrating institutional application filing, document vaults, deficiency remediation, and scrutiny workflows.
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] text-blue-300 bg-white/5 px-2.5 py-1 rounded border border-white/10">
              <ShieldCheck className="h-3.5 w-3.5" />
              Simulated Demo Data Only
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Public Information</h4>
            <ul className="space-y-2 text-xs">
              {PUBLIC_NAV.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Prototype Portals</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Institution Administrator Login
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Verification Officer Scrutiny Desk
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  AICTE Official Monitoring View
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-white transition-colors">
                  New Institution Registration (Demo)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Prototype Notice</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              This application runs strictly in your browser without a backend server, database, payment gateway, or real AICTE API connection. Fictional names and sample references are used throughout.
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} AICTE SmartVerify Prototype • Educational &amp; UI Demonstration Platform
        </div>
      </footer>
    </div>
  );
}
