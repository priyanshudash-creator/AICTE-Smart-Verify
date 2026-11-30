import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Clock,
} from 'lucide-react';
import Logo from '../../components/common/Logo';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLES } from '../../data/mockData';

function evaluatePasswordStrength(pwd) {
  if (!pwd) return { score: 0, label: 'Empty', color: 'bg-slate-200', text: 'text-slate-400' };
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-[#DC2626]', text: 'text-[#DC2626]' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-[#F59E0B]', text: 'text-[#D97706]' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-[#2563EB]', text: 'text-[#2563EB]' };
  return { score: 4, label: 'Strong', color: 'bg-[#16A34A]', text: 'text-[#16A34A]' };
}

export default function SignupPage() {
  const { signup, isUsernameUnique } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    mobile: '',
    institutionName: '',
    aicteId: '',
    role: ROLES.INSTITUTION_ADMIN,
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });

  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);

  const strength = useMemo(() => evaluatePasswordStrength(form.password), [form.password]);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full Name is required.';
    if (!form.username.trim()) {
      next.username = 'Username is required.';
    } else if (!/^[a-zA-Z0-9_.-]{4,}$/.test(form.username.trim())) {
      next.username = 'Username must be at least 4 characters (letters, numbers, _, ., -).';
    } else if (!isUsernameUnique(form.username)) {
      next.username = 'This username already exists in demo browser storage.';
    }

    if (!form.email.trim()) {
      next.email = 'Official Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }

    if (!form.mobile.trim()) {
      next.mobile = 'Mobile Number is required.';
    } else if (!/^[6-9]\d{9}$/.test(form.mobile.replace(/[\s-]/g, ''))) {
      next.mobile = 'Enter a valid 10-digit Indian mobile number.';
    }

    if (!form.institutionName.trim()) {
      next.institutionName = 'Institution / Organization Name is required.';
    }

    if (!form.password) {
      next.password = 'Password is required.';
    } else if (form.password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }

    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }

    if (!form.acceptTerms) {
      next.acceptTerms = 'You must accept the prototype terms and conditions.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const res = signup(form);
    if (!res.ok) {
      setErrors((prev) => ({ ...prev, username: res.message }));
      return;
    }
    setCreatedUser(res.user);
    showToast('Prototype account registered with Pending Approval status.', 'success');
  };

  if (createdUser) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
        <div className="max-w-xl w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6 text-center">
          <div className="h-14 w-14 rounded-full bg-amber-50 border border-amber-200 text-[#F59E0B] flex items-center justify-center mx-auto">
            <Clock className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 text-[#D97706] border border-amber-200 text-xs font-semibold">
              Account Pending Approval (Frontend Prototype)
            </span>
            <h1 className="text-2xl font-bold text-[#102A43]">Registration Recorded Locally</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your demo account for <strong>{createdUser.institutionName}</strong> ({createdUser.role}) has been saved to browser <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">localStorage</code> with status <strong>Pending Approval (Demo)</strong>.
            </p>
          </div>

          <div className="bg-[#F5F7FA] border border-slate-200 rounded-xl p-4 text-left text-xs space-y-1.5">
            <p>
              <strong className="text-[#102A43]">Username:</strong>{' '}
              <span className="font-mono">{createdUser.username}</span>
            </p>
            <p>
              <strong className="text-[#102A43]">Email:</strong> {createdUser.email}
            </p>
            <p>
              <strong className="text-[#102A43]">Role:</strong> {createdUser.role}
            </p>
            <p className="text-amber-800 pt-1">
              <strong>Prototype Disclaimer:</strong> No real email or SMS/OTP verification was performed. To activate this demo user, sign in as the <strong>AICTE Official</strong> demo role and approve it under Institution &amp; Registration Management.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-sm font-semibold transition-colors"
            >
              Go to Login Page
            </Link>
            <button
              type="button"
              onClick={() => {
                setCreatedUser(null);
                setForm({
                  fullName: '',
                  username: '',
                  email: '',
                  mobile: '',
                  institutionName: '',
                  aicteId: '',
                  role: ROLES.INSTITUTION_ADMIN,
                  password: '',
                  confirmPassword: '',
                  acceptTerms: false,
                });
              }}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              Register Another Demo User
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <Logo />
            <h1 className="text-2xl font-bold text-[#102A43] mt-4">Create Prototype Account</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Frontend demonstration only — stores registration locally without real email or OTP verification.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-semibold">
            <ShieldAlert className="h-3.5 w-3.5" /> Prototype Registration
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Full Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Dr. Ananya Deshpande"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
              {errors.fullName && <p className="text-xs text-[#DC2626] mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Username <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="ananya_inst_admin"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
              {errors.username && <p className="text-xs text-[#DC2626] mt-1">{errors.username}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Official Email <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="principal@college-sample.demo"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
              {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Mobile Number <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="tel"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="9876543210"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
              {errors.mobile && <p className="text-xs text-[#DC2626] mt-1">{errors.mobile}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Institution Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={form.institutionName}
                onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
                placeholder="Apex Technical Institute (Sample)"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
              {errors.institutionName && (
                <p className="text-xs text-[#DC2626] mt-1">{errors.institutionName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                AICTE Institution ID <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={form.aicteId}
                onChange={(e) => setForm({ ...form, aicteId: e.target.value })}
                placeholder="SV-PID-XXXXX"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#102A43] mb-1">
              Account Role <span className="text-[#DC2626]">*</span>
            </label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
            >
              <option value={ROLES.INSTITUTION_ADMIN}>Institution Administrator</option>
              <option value={ROLES.AICTE_OFFICIAL}>AICTE Official</option>
              <option value={ROLES.VERIFICATION_OFFICER}>Verification Officer</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Password <span className="text-[#DC2626]">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 8 characters"
                  className="w-full pl-3.5 pr-10 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {/* Password Strength Indicator */}
              {form.password && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Password Strength:</span>
                    <span className={`font-semibold ${strength.text}`}>{strength.label}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 h-1.5">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div
                        key={lvl}
                        className={`rounded-full ${
                          strength.score >= lvl ? strength.color : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
              {errors.password && <p className="text-xs text-[#DC2626] mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                Confirm Password <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type={showPwd ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
              />
              {form.confirmPassword && form.confirmPassword === form.password && (
                <p className="text-xs text-[#16A34A] mt-1 inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Passwords match
                </p>
              )}
              {errors.confirmPassword && (
                <p className="text-xs text-[#DC2626] mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" /> {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="inline-flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={form.acceptTerms}
                onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })}
                className="mt-0.5 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>
                I acknowledge that this is a <strong>frontend prototype</strong> and accept the{' '}
                <button
                  type="button"
                  onClick={() => setTermsModalOpen(true)}
                  className="text-[#2563EB] font-semibold hover:underline"
                >
                  Prototype Terms &amp; Conditions
                </button>
                .
              </span>
            </label>
            {errors.acceptTerms && (
              <p className="text-xs text-[#DC2626] mt-1">{errors.acceptTerms}</p>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <UserPlus className="h-4 w-4" /> Create Account
            </button>
            <p className="text-xs text-slate-600">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
                Sign In →
              </Link>
            </p>
          </div>
        </form>
      </div>

      <Modal
        open={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        title="Prototype Terms & Conditions"
        maxWidth="max-w-lg"
        footer={
          <button
            type="button"
            onClick={() => setTermsModalOpen(false)}
            className="px-4 py-2 rounded-lg bg-[#102A43] text-white text-sm font-medium"
          >
            Understood
          </button>
        }
      >
        <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
          <p>
            1. <strong>Frontend Demonstration Only:</strong> AICTE SmartVerify does not connect to any official government or AICTE servers, databases, or verification agencies.
          </p>
          <p>
            2. <strong>Local Storage Only:</strong> All profile entries, uploaded sample document metadata, and registration data stay locally inside your browser&apos;s <code className="font-mono">localStorage</code>.
          </p>
          <p>
            3. <strong>No Personal/Sensitive Data:</strong> Do not upload real confidential documents or real personal passwords.
          </p>
        </div>
      </Modal>
    </div>
  );
}
