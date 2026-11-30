import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  FileStack,
  FilePlus2,
  FolderCheck,
  AlertOctagon,
  FileBadge2,
  CreditCard,
  Bell,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ClipboardCheck,
  RefreshCw,
  ShieldCheck,
  GitBranch,
  Search,
  Home,
} from 'lucide-react';
import Logo from '../common/Logo';
import PrototypeBanner from '../common/PrototypeBanner';
import { ConfirmDialog } from '../common/Modal';
import { useAuth, getDefaultRouteForRole } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { ROLES } from '../../data/mockData';

function getNavItemsForRole(role) {
  if (role === ROLES.VERIFICATION_OFFICER) {
    return [
      { to: '/officer/scrutiny', label: 'Scrutiny Workbench', icon: ClipboardCheck },
      { to: '/officer/re-scrutiny', label: 'Re-Scrutiny Queue', icon: RefreshCw },
      { to: '/officer/documents', label: 'Document Review', icon: FolderCheck },
      { to: '/officer/deficiencies', label: 'Deficiency Tracker', icon: AlertOctagon },
      { to: '/officer/eoa-reports', label: 'EoA Reports', icon: FileBadge2 },
      { to: '/officer/notifications', label: 'Notifications', icon: Bell, showBadge: true },
      { to: '/officer/analytics', label: 'Reports & Analytics', icon: BarChart3 },
      { to: '/officer/settings', label: 'Settings', icon: Settings },
    ];
  }

  if (role === ROLES.AICTE_OFFICIAL) {
    return [
      { to: '/official/dashboard', label: 'Official Dashboard', icon: LayoutDashboard },
      { to: '/official/institutions', label: 'Institution Management', icon: Building2 },
      { to: '/official/applications', label: 'Application Monitoring', icon: FileStack },
      { to: '/official/workflow', label: 'Verification Workflow', icon: GitBranch },
      { to: '/official/deficiencies', label: 'Deficiency Monitoring', icon: AlertOctagon },
      { to: '/official/eoa-reports', label: 'EoA Reports', icon: FileBadge2 },
      { to: '/official/payments', label: 'Payment History', icon: CreditCard },
      { to: '/official/notifications', label: 'Notifications', icon: Bell, showBadge: true },
      { to: '/official/analytics', label: 'Reports & Analytics', icon: BarChart3 },
      { to: '/official/settings', label: 'Settings', icon: Settings },
    ];
  }

  // Exact 12 sidebar items for Institution Administrator (plus Logout below)
  return [
    { to: '/institution/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/institution/profile', label: 'Institution Profile', icon: Building2 },
    { to: '/institution/applications', label: 'My Applications', icon: FileStack },
    { to: '/institution/applications/new', label: 'New Application', icon: FilePlus2 },
    { to: '/institution/documents', label: 'Document Management', icon: FolderCheck },
    { to: '/institution/deficiencies', label: 'Deficiency Reports', icon: AlertOctagon },
    { to: '/institution/eoa-reports', label: 'EoA Reports', icon: FileBadge2 },
    { to: '/institution/payments', label: 'Payment History', icon: CreditCard },
    { to: '/institution/notifications', label: 'Notifications', icon: Bell, showBadge: true },
    { to: '/institution/analytics', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/institution/settings', label: 'Settings', icon: Settings },
  ];
}

export default function DashboardLayout() {
  const { currentUser, logout, quickLoginByRole } = useAuth();
  const { notifications, markNotificationRead, settings } = useAppData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [quickJump, setQuickJump] = useState('');
  const topbarMenusRef = useRef(null);

  useEffect(() => {
    setNotifMenuOpen(false);
    setProfileMenuOpen(false);
    setRoleSwitcherOpen(false);
    setQuickJump('');
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (topbarMenusRef.current && !topbarMenusRef.current.contains(e.target)) {
        setNotifMenuOpen(false);
        setProfileMenuOpen(false);
        setRoleSwitcherOpen(false);
        setQuickJump('');
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setNotifMenuOpen(false);
        setProfileMenuOpen(false);
        setRoleSwitcherOpen(false);
        setQuickJump('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const navItems = useMemo(
    () => getNavItemsForRole(currentUser?.role || ROLES.INSTITUTION_ADMIN),
    [currentUser?.role]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const activeNav = navItems.find((item) => location.pathname === item.to) ||
    navItems.find((item) => location.pathname.startsWith(item.to) && item.to !== '/institution/applications') || {
      label: 'SmartVerify Portal',
    };

  const handleLogout = () => {
    logout();
    showToast('Signed out of the SmartVerify demo session.', 'info');
    navigate('/login');
  };

  const handleSwitchRole = (role) => {
    const res = quickLoginByRole(role);
    setRoleSwitcherOpen(false);
    setProfileMenuOpen(false);
    showToast(`Switched demo view to ${role}`, 'info', 'Demo Role Switched');
    navigate(res.redirectTo);
  };

  const filteredNavItems = useMemo(() => {
    if (!quickJump.trim()) return [];
    const q = quickJump.toLowerCase();
    return navItems.filter((item) => item.label.toLowerCase().includes(q));
  }, [quickJump, navItems]);

  const themeClass =
    settings?.theme === 'dark'
      ? 'theme-dark'
      : settings?.theme === 'contrast'
      ? 'theme-contrast'
      : '';
  const densityClass = settings?.density === 'compact' ? 'density-compact' : '';

  const baseRolePrefix =
    currentUser?.role === ROLES.VERIFICATION_OFFICER
      ? '/officer'
      : currentUser?.role === ROLES.AICTE_OFFICIAL
      ? '/official'
      : '/institution';

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-[#102A43] text-slate-100 select-none">
      <div
        className={`h-16 px-4 flex items-center border-b border-white/10 ${
          collapsed && !isMobile ? 'justify-center' : 'justify-between'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate(getDefaultRouteForRole(currentUser?.role))}
          className="text-left focus:outline-none"
        >
          <Logo dark compact={collapsed && !isMobile} />
        </button>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Active Role Chip */}
      {(!collapsed || isMobile) && (
        <div className="px-4 py-3 border-b border-white/10 bg-white/5">
          <p className="text-[10px] uppercase tracking-wider text-blue-300 font-semibold">
            Active Demo Role
          </p>
          <p className="text-xs font-semibold text-white truncate mt-0.5">
            {currentUser?.role}
          </p>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/institution/applications'}
              onClick={() => isMobile && setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.showBadge && unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-400 text-[#102A43] tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={() => setLogoutConfirmOpen(true)}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-200 hover:bg-red-500/20 hover:text-white transition-colors mt-2 ${
            collapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </nav>

      {(!collapsed || isMobile) && (
        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 transition-colors"
          >
            <Home className="h-3.5 w-3.5" /> Public Website
          </button>
        </div>
      )}
    </div>
  );

  const initials = (currentUser?.fullName || 'SV')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`min-h-screen flex bg-[#F5F7FA] sv-main-bg ${themeClass} ${densityClass}`}>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 transition-all duration-200 no-print ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#102A43]/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-68 max-w-[82vw] h-full z-10 shadow-2xl">
            <SidebarContent isMobile />
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <PrototypeBanner compact />

        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 sv-card bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:inline-flex p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#102A43]"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label="Toggle sidebar collapse"
            >
              {collapsed ? (
                <ChevronRight className="h-5 w-5" />
              ) : (
                <ChevronLeft className="h-5 w-5" />
              )}
            </button>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-[#102A43] sv-text-primary truncate">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div ref={topbarMenusRef} className="flex items-center gap-2 sm:gap-3">
            {/* Quick Jump Search */}
            <div className="relative hidden xl:block w-56">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickJump}
                onChange={(e) => setQuickJump(e.target.value)}
                placeholder="Jump to module..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
              />
              {filteredNavItems.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-50">
                  {filteredNavItems.map((item) => (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => {
                        setQuickJump('');
                        navigate(item.to);
                      }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-blue-50 text-[#102A43] flex items-center gap-2"
                    >
                      <item.icon className="h-3.5 w-3.5 text-[#2563EB]" />
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Demo Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setRoleSwitcherOpen((v) => !v);
                  setNotifMenuOpen(false);
                  setProfileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-[#2563EB] text-xs font-semibold hover:bg-blue-100 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Switch Role</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {roleSwitcherOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50">
                  <div className="px-2.5 py-1.5 border-b border-slate-100 mb-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Demo Role Switcher
                    </p>
                  </div>
                  {[ROLES.INSTITUTION_ADMIN, ROLES.VERIFICATION_OFFICER, ROLES.AICTE_OFFICIAL].map(
                    (role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleSwitchRole(role)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                          currentUser?.role === role
                            ? 'bg-blue-50 text-[#2563EB] font-semibold'
                            : 'text-[#334155] hover:bg-slate-50'
                        }`}
                      >
                        <span>{role}</span>
                        {currentUser?.role === role && (
                          <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                        )}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifMenuOpen((v) => !v);
                  setRoleSwitcherOpen(false);
                  setProfileMenuOpen(false);
                }}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#102A43]">Notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifMenuOpen(false);
                        navigate(`${baseRolePrefix}/notifications`);
                      }}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.slice(0, 5).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifMenuOpen(false);
                          navigate(`${baseRolePrefix}/notifications`);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-2.5 ${
                          !n.read ? 'bg-blue-50/40' : ''
                        }`}
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                            n.read ? 'bg-slate-300' : 'bg-[#2563EB]'
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#102A43] truncate">{n.title}</p>
                          <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{n.timestamp}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotifMenuOpen(false);
                  setRoleSwitcherOpen(false);
                }}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <div className="h-7 w-7 rounded-full bg-[#102A43] text-white text-xs font-semibold flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden md:block text-left max-w-[140px]">
                  <p className="text-xs font-semibold text-[#102A43] truncate">
                    {currentUser?.fullName}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">{currentUser?.role}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-[#102A43] truncate">
                      {currentUser?.fullName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate(`${baseRolePrefix}/settings`);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs text-[#334155] hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Settings className="h-3.5 w-3.5" /> Settings &amp; Preferences
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('/');
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs text-[#334155] hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Home className="h-3.5 w-3.5" /> Public Home Page
                  </button>
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setLogoutConfirmOpen(true);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-[#DC2626] hover:bg-red-50 flex items-center gap-2 font-medium"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        message="Are you sure you want to exit your SmartVerify demo portal session? Your browser demo records will remain saved in localStorage."
        confirmLabel="Logout"
        variant="danger"
      />
    </div>
  );
}
