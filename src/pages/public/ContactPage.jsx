import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, Info } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';

export default function ContactPage() {
  const { addContactMessage, contactMessages } = useAppData();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    if (!form.email.trim()) next.email = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = 'Please enter a valid email address.';
    if (!form.subject.trim()) next.subject = 'Subject is required.';
    if (!form.message.trim() || form.message.trim().length < 10)
      next.message = 'Please enter a message (at least 10 characters).';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const saved = addContactMessage(form);
    setSubmittedRecord(saved);
    setForm({ name: '', email: '', subject: '', message: '' });
    setErrors({});
    showToast('Prototype inquiry saved locally in browser state.', 'success', 'Inquiry Recorded');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
          Helpdesk &amp; Inquiries (Demo)
        </span>
        <h1 className="text-3xl font-bold text-[#102A43] mt-1">Contact SmartVerify Support</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Submit a sample institutional inquiry or verification workflow query. Messages are stored locally in your browser to demonstrate frontend validation and confirmation feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {submittedRecord && (
            <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div className="text-sm text-emerald-900">
                <p className="font-semibold">Thank you! Your inquiry has been logged (Frontend Demo).</p>
                <p className="text-xs mt-1 text-emerald-800">
                  Reference ID: <span className="font-mono font-semibold">{submittedRecord.id}</span> • Recorded at{' '}
                  {submittedRecord.submittedAt}. No external email was transmitted.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1.5">
                  Full Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Dr. Priya Sharma"
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-[#DC2626] focus:ring-red-200'
                      : 'border-slate-300 focus:ring-[#2563EB]/25 focus:border-[#2563EB]'
                  }`}
                />
                {errors.name && <p className="text-xs text-[#DC2626] mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1.5">
                  Official Email <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="principal@institution.demo"
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-[#DC2626] focus:ring-red-200'
                      : 'border-slate-300 focus:ring-[#2563EB]/25 focus:border-[#2563EB]'
                  }`}
                />
                {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1.5">
                Subject <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Query regarding EoA Fire NOC renewal timeline"
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 ${
                  errors.subject
                    ? 'border-[#DC2626] focus:ring-red-200'
                    : 'border-slate-300 focus:ring-[#2563EB]/25 focus:border-[#2563EB]'
                }`}
              />
              {errors.subject && <p className="text-xs text-[#DC2626] mt-1">{errors.subject}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102A43] mb-1.5">
                Message <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Describe your institutional query or prototype feedback..."
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 ${
                  errors.message
                    ? 'border-[#DC2626] focus:ring-red-200'
                    : 'border-slate-300 focus:ring-[#2563EB]/25 focus:border-[#2563EB]'
                }`}
              />
              {errors.message && <p className="text-xs text-[#DC2626] mt-1">{errors.message}</p>}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <Send className="h-4 w-4" /> Submit Inquiry (Demo)
            </button>
          </form>
        </div>

        {/* Side Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-[#102A43]">Sample Helpdesk Directory</h2>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#2563EB] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-[#102A43]">Prototype Coordination Cell (Sample)</p>
                  <p className="text-xs">Sector 12 Institutional Complex, New Delhi 110070 (Fictional Demo Address)</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#2563EB] shrink-0" />
                <span className="text-xs font-mono">+91 11 0000 4500 (Demo Helpline)</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#2563EB] shrink-0" />
                <span className="text-xs font-mono">support@smartverify.demo</span>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-900 flex items-start gap-2">
              <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
              <span>All contact details above are illustrative placeholders for this frontend prototype.</span>
            </div>
          </div>

          {contactMessages.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
              <h3 className="text-sm font-semibold text-[#102A43]">
                Recent Demo Submissions ({contactMessages.length})
              </h3>
              <div className="space-y-2.5 max-h-56 overflow-y-auto">
                {contactMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="bg-[#F5F7FA] border border-slate-200 rounded-lg p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#102A43]">{msg.subject}</span>
                      <span className="text-[10px] text-slate-400">{msg.submittedAt}</span>
                    </div>
                    <p className="text-slate-600 mt-1 line-clamp-2">{msg.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
