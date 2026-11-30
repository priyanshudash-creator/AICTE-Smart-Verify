import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Building2,
  ClipboardCheck,
  Landmark,
} from 'lucide-react';
import Logo from '../../components/common/Logo';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DEMO_USERS } from '../../data/mockData';

export default function LoginPage() {
  const { login, quickLoginByRole, rememberedIdentifier } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState(rememberedIdentifier || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedIdentifier));
  const [feedback, setFeedback] = useState(null);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setFeedback({
        type: 'error',
        message: 'Please enter both Email/Username and Password to continue.',
      });
      return;
    }

    const res = login(identifier, password, rememberMe);
    if (!res.ok) {
      setFeedback({ type: 'error', message: res.message });
      return;
    }

    setFeedback({
      type: 'success',
      message: `Signed in as ${res.user.fullName} (${res.user.role}). Redirecting...`,
    });
    showToast(`Welcome back, ${res.user.fullName}`, 'success');
    navigate(res.redirectTo);
  };

  const handleQuickRoleLogin = (user) => {
    const res = quickLoginByRole(user.role);
    showToast(`Logged into ${user.role} demo dashboard`, 'success');
    navigate(res.redirectTo);
  };

  const handleFillCredentials = (user) => {
    setIdentifier(user.email);
    setPassword(user.password);
    setFeedback(null);
  };

  const roleIconMap = {
    'Institution Administrator': Building2,
    'Verification Officer': ClipboardCheck,
    'AICTE Official': Landmark,
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-10">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Login Card */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <Logo />
            </div>

            <h1 className="text-2xl font-bold text-[#102A43]">Welcome Back</h1>
            <p className="text-sm text-slate-500 mt-1">
              Sign in to the AICTE SmartVerify frontend prototype portal using demo credentials.
            </p>

            {feedback && (
              <div
                className={`mt-4 p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                  feedback.type === 'error'
                    ? 'bg-red-50 border-red-200 text-[#DC2626]'
                    : 'bg-emerald-50 border-emerald-200 text-[#16A34A]'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1.5">
                  Email or Username <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@vanguard.demo or vanguard_admin"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1.5">
                  Password <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter demo password (Demo@123)"
                    className="w-full pl-3.5 pr-11 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  Remember Me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMsg('');
                    setForgotEmail('');
                    setForgotOpen(true);
                  }}
                  className="font-medium text-[#2563EB] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                <LogIn className="h-4 w-4" /> Login to Demo Portal
              </button>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>New institution or reviewer?</span>
            <Link to="/signup" className="font-semibold text-[#2563EB] hover:underline">
              Create Account (Demo) →
            </Link>
          </div>
        </div>

        {/* Right: Quick Demo Credentials Panel */}
        <div className="lg:col-span-5 bg-[#102A43] text-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4" />
              Simulated Demo Roles
            </div>
            <h2 className="text-lg font-bold">Instant Role Access</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              This is a frontend-only prototype with no server authentication. Click <strong>Fill</strong> to test form validation or <strong>Quick Login</strong> to jump straight into a role dashboard.
            </p>

            <div className="space-y-3 pt-1">
              {DEMO_USERS.map((u) => {
                const Icon = roleIconMap[u.role] || Building2;
                return (
                  <div
                    key={u.id}
                    className="bg-white/5 border border-white/15 rounded-xl p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-[#2563EB]/30 border border-blue-400/30 flex items-center justify-center shrink-0">
                          <Icon className="h-4 w-4 text-blue-200" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{u.role}</p>
                          <p className="text-[11px] text-slate-300 font-mono">{u.email}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded text-blue-200">
                        Demo@123
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleFillCredentials(u)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
                      >
                        Fill Form
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickRoleLogin(u)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
                      >
                        Quick Login
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-5 pt-4 border-t border-white/10">
            Prototype Note: No real passwords, tokens, or AICTE servers are contacted.
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Password Assistance (Demo Prototype)"
        subtitle="Frontend demonstration only — no real email is sent"
        maxWidth="max-w-md"
        footer={
          <button
            type="button"
            onClick={() => setForgotOpen(false)}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        }
      >
        <div className="space-y-4 text-sm">
          <p className="text-slate-600 text-xs leading-relaxed">
            In this frontend-only prototype, all preset demo accounts use password{' '}
            <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded font-semibold text-[#102A43]">
              Demo@123
            </code>
            . Enter an email below to simulate a reset confirmation message.
          </p>
          <input
            type="email"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            placeholder="admin@vanguard.demo"
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
          />
          <button
            type="button"
            onClick={() => {
              if (!forgotEmail.trim()) {
                setForgotMsg('Please enter an email address.');
                return;
              }
              setForgotMsg(
                `Simulated reminder: Use Demo@123 for preset accounts (no email sent to ${forgotEmail}).`
              );
            }}
            className="w-full py-2 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-blue-700"
          >
            Simulate Reset Instruction
          </button>
          {forgotMsg && (
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900">
              {forgotMsg}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
