import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Sliders,
  Bell,
  Lock,
  Palette,
  RotateCcw,
  LogOut,
  Save,
  ShieldAlert,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';

export default function SettingsPage() {
  const { currentUser, updateCurrentUserProfile, logout, resetAuthDemo } = useAuth();
  const { settings, updateSettings, resetDemoData } = useAppData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    fullName: currentUser?.fullName || '',
    designation: currentUser?.designation || '',
    email: currentUser?.email || '',
    mobile: currentUser?.mobile || '',
  });

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      showToast('Full Name cannot be empty.', 'error');
      return;
    }
    updateCurrentUserProfile(profileForm);
    showToast('Profile settings saved locally.', 'success');
  };

  const handlePasswordDemo = (e) => {
    e.preventDefault();
    if (!pwdForm.currentPassword || !pwdForm.newPassword) {
      showToast('Fill in password fields to test validation.', 'warning');
      return;
    }
    if (pwdForm.newPassword.length < 8) {
      showToast('New demo password must be at least 8 characters.', 'error');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showToast('Confirmation password does not match.', 'error');
      return;
    }
    setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    showToast(
      'Demo UI feedback: Password change simulated locally (preset Demo@123 remains active).',
      'info'
    );
  };

  const handleResetAll = () => {
    resetDemoData();
    resetAuthDemo();
    showToast('All browser demo records restored to initial sample state.', 'success');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Profile Settings */}
      <form
        onSubmit={handleSaveProfile}
        className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <User className="h-4 w-4 text-[#2563EB]" />
          <h2 className="text-base font-bold text-[#102A43] sv-text-primary">Profile Settings</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#102A43] mb-1">Full Name</label>
            <input
              type="text"
              value={profileForm.fullName}
              onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#102A43] mb-1">Designation</label>
            <input
              type="text"
              value={profileForm.designation}
              onChange={(e) => setProfileForm({ ...profileForm, designation: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#102A43] mb-1">Email</label>
            <input
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#102A43] mb-1">Mobile Number</label>
            <input
              type="text"
              value={profileForm.mobile}
              onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#102A43] text-white text-xs font-semibold hover:bg-[#1E3A5F]"
          >
            <Save className="h-3.5 w-3.5" /> Save Profile
          </button>
        </div>
      </form>

      {/* Account & Theme Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Sliders className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#102A43] sv-text-primary">
              Account Preferences
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Table Rows Per Page
              </label>
              <select
                value={settings.pageSize}
                onChange={(e) => {
                  updateSettings({ pageSize: Number(e.target.value) });
                  showToast('Table page size updated.', 'info');
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value={5}>5 rows</option>
                <option value={6}>6 rows (Default)</option>
                <option value={10}>10 rows</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Display Language
              </label>
              <select
                value={settings.language}
                onChange={(e) => {
                  updateSettings({ language: e.target.value });
                  showToast('Display language preference saved.', 'info');
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option>English (India)</option>
                <option>English (US)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Theme Preference */}
        <div className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Palette className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#102A43] sv-text-primary">Theme Preference</h2>
          </div>

          <div className="space-y-2.5 text-xs">
            {[
              { id: 'light', label: 'Enterprise Light (Default)', desc: 'Navy #102A43 + Light Grey #F5F7FA' },
              { id: 'contrast', label: 'High-Contrast Borders', desc: 'Crisper card borders for reviews' },
              { id: 'dark', label: 'Slate Dark Workspace (Demo)', desc: 'Low-glare dark background cards' },
            ].map((t) => (
              <label
                key={t.id}
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer ${
                  settings.theme === t.id ? 'border-[#2563EB] bg-blue-50/40' : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="theme"
                  checked={settings.theme === t.id}
                  onChange={() => {
                    updateSettings({ theme: t.id });
                    showToast(`Switched theme to ${t.label}.`, 'info');
                  }}
                  className="mt-0.5 text-[#2563EB]"
                />
                <div>
                  <p className="font-semibold text-[#102A43]">{t.label}</p>
                  <p className="text-slate-500">{t.desc}</p>
                </div>
              </label>
            ))}

            <label className="inline-flex items-center gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.density === 'compact'}
                onChange={(e) =>
                  updateSettings({ density: e.target.checked ? 'compact' : 'comfortable' })
                }
                className="rounded border-slate-300 text-[#2563EB]"
              />
              <span className="font-medium text-slate-700">Compact table row density</span>
            </label>
          </div>
        </div>
      </div>

      {/* Notification Preferences + Password UI (Demo Only) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Bell className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#102A43] sv-text-primary">
              Notification Preferences
            </h2>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            {[
              { key: 'emailDemo', label: 'Simulated Email Alert Indicators' },
              { key: 'deficiencyAlerts', label: 'New Deficiency Raised Notifications' },
              { key: 'deadlineReminders', label: 'Upcoming Submission Deadline Alerts' },
              { key: 'scrutinyUpdates', label: 'Scrutiny & Re-Scrutiny Stage Updates' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-[#334155]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings.notifications?.[item.key])}
                  onChange={(e) => {
                    updateSettings({ notifications: { [item.key]: e.target.checked } });
                    showToast('Notification preference updated.', 'info');
                  }}
                  className="rounded border-slate-300 text-[#2563EB] h-4 w-4"
                />
              </label>
            ))}
          </div>
        </div>

        <form
          onSubmit={handlePasswordDemo}
          className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-3.5"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-base font-bold text-[#102A43] sv-text-primary">
                Password Settings
              </h2>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-[#D97706] border border-amber-200">
              DEMO ONLY
            </span>
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-[#2563EB]" />
            Frontend validation demo only — no real authentication credentials are altered.
          </div>

          <input
            type="password"
            value={pwdForm.currentPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
            placeholder="Current Password (Demo)"
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
          />
          <input
            type="password"
            value={pwdForm.newPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
            placeholder="New Password (Min 8 chars)"
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
          />
          <input
            type="password"
            value={pwdForm.confirmPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
            placeholder="Confirm New Password"
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Simulate Password Update
          </button>
        </form>
      </div>

      {/* Session & Prototype Reset Actions */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#102A43]">Prototype Data &amp; Session Controls</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Reset sample applications, documents, and deficiencies back to factory demo data or sign out.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-[#102A43]"
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </button>
          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetAll}
        title="Reset Prototype Data"
        message="This will clear your local browser edits and restore all initial sample applications, documents, deficiencies, and reports."
        confirmLabel="Restore Defaults"
        variant="primary"
      />

      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={() => {
          logout();
          navigate('/login');
        }}
        title="Confirm Logout"
        message="Sign out of the SmartVerify prototype portal?"
        confirmLabel="Logout"
      />
    </div>
  );
}
