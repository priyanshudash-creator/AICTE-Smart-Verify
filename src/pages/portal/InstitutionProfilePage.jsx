import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Edit3,
  Save,
  X,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';

const PROFILE_FIELDS = [
  'name',
  'aictePermanentId',
  'type',
  'establishmentYear',
  'address',
  'state',
  'district',
  'pinCode',
  'officialEmail',
  'contactNumber',
  'website',
  'affiliatedUniversity',
  'headOfInstitution',
];

export default function InstitutionProfilePage() {
  const { currentUser } = useAuth();
  const { institutions, updateInstitution } = useAppData();
  const { showToast } = useToast();

  const instId = currentUser?.institutionId || 'inst-1';
  const institution = useMemo(
    () => institutions.find((i) => i.id === instId) || institutions[0],
    [institutions, instId]
  );

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(institution);
  const [newCourse, setNewCourse] = useState({ name: '', level: 'UG', intake: 60, shift: '1st Shift' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(institution);
  }, [institution]);

  const completionPct = useMemo(() => {
    let filled = 0;
    PROFILE_FIELDS.forEach((key) => {
      if (String(form?.[key] || '').trim()) filled += 1;
    });
    if ((form?.availableCourses || []).length > 0) filled += 1;
    if (Number(form?.approvedIntake || 0) > 0) filled += 1;
    const total = PROFILE_FIELDS.length + 2;
    return Math.round((filled / total) * 100);
  }, [form]);

  const computedTotalIntake = useMemo(
    () => (form?.availableCourses || []).reduce((sum, c) => sum + Number(c.intake || 0), 0),
    [form?.availableCourses]
  );

  const handleAddCourse = () => {
    if (!newCourse.name.trim()) {
      showToast('Enter a course/programme name before adding.', 'warning');
      return;
    }
    const nextCourses = [
      ...(form.availableCourses || []),
      { ...newCourse, id: `c-${Date.now()}`, intake: Number(newCourse.intake) || 60 },
    ];
    const nextTotal = nextCourses.reduce((s, c) => s + Number(c.intake || 0), 0);
    setForm({ ...form, availableCourses: nextCourses, approvedIntake: nextTotal });
    setNewCourse({ name: '', level: 'UG', intake: 60, shift: '1st Shift' });
  };

  const handleRemoveCourse = (courseId) => {
    const nextCourses = (form.availableCourses || []).filter((c) => c.id !== courseId);
    const nextTotal = nextCourses.reduce((s, c) => s + Number(c.intake || 0), 0);
    setForm({ ...form, availableCourses: nextCourses, approvedIntake: nextTotal });
  };

  const validate = () => {
    const next = {};
    if (!form.name?.trim()) next.name = 'Institution Name is required.';
    if (!form.aictePermanentId?.trim()) next.aictePermanentId = 'AICTE Permanent ID is required.';
    if (!form.officialEmail?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.officialEmail))
      next.officialEmail = 'Valid official email is required.';
    if (!/^\d{6}$/.test(String(form.pinCode || '').trim()))
      next.pinCode = 'PIN Code must be 6 digits.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) {
      showToast('Please fix validation errors before saving.', 'error');
      return;
    }
    updateInstitution(institution.id, {
      ...form,
      approvedIntake: computedTotalIntake || Number(form.approvedIntake) || 0,
    });
    setEditing(false);
    showToast('Institution profile updated in browser demo storage.', 'success');
  };

  const handleCancel = () => {
    setForm(institution);
    setErrors({});
    setEditing(false);
  };

  const renderInput = (label, field, type = 'text', required = false) => (
    <div>
      <label className="block text-xs font-semibold text-[#102A43] mb-1">
        {label} {required && <span className="text-[#DC2626]">*</span>}
      </label>
      <input
        type={type}
        disabled={!editing}
        value={form?.[field] || ''}
        onChange={(e) => setForm({ ...form, [field]: e.target.value })}
        className={`w-full px-3.5 py-2 text-sm rounded-lg border transition-colors ${
          editing
            ? 'bg-white border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]'
            : 'bg-slate-50 border-slate-200 text-slate-700 cursor-default'
        }`}
      />
      {errors[field] && <p className="text-xs text-[#DC2626] mt-1">{errors[field]}</p>}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header & Profile Completion Indicator */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-xl bg-[#102A43] text-white flex items-center justify-center shrink-0">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#102A43] sv-text-primary">{institution.name}</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Permanent ID: <span className="font-mono font-semibold">{institution.aictePermanentId}</span> •{' '}
              {institution.state}, {institution.district}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="min-w-[210px] bg-[#F5F7FA] border border-slate-200 rounded-lg p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-[#102A43]">Profile Completion</span>
              <span className="font-bold text-[#16A34A] tabular-nums">{completionPct}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#16A34A] transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          {!editing ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <Edit3 className="h-4 w-4" /> Edit Profile
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm"
              >
                <Save className="h-4 w-4" /> Save Changes
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Institutional Details Grid */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
        <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#102A43]">
            Institutional Particulars (Sample Record)
          </h3>
          <span className="text-xs text-slate-500 inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> {institution.complianceStatus}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderInput('Institution Name', 'name', 'text', true)}
          {renderInput('AICTE Permanent ID', 'aictePermanentId', 'text', true)}

          <div>
            <label className="block text-xs font-semibold text-[#102A43] mb-1">Institution Type</label>
            <select
              disabled={!editing}
              value={form?.type || ''}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className={`w-full px-3.5 py-2 text-sm rounded-lg border ${
                editing ? 'bg-white border-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <option>Private Self-Financed</option>
              <option>Private Autonomous</option>
              <option>Government Aided</option>
              <option>Government</option>
              <option>Trust / Society Managed</option>
            </select>
          </div>

          {renderInput('Establishment Year', 'establishmentYear', 'text')}
          {renderInput('Affiliated University', 'affiliatedUniversity', 'text')}
          {renderInput('Head of Institution', 'headOfInstitution', 'text')}
          <div className="md:col-span-2 lg:col-span-3">
            {renderInput('Campus Address', 'address', 'text')}
          </div>
          {renderInput('State', 'state', 'text')}
          {renderInput('District', 'district', 'text')}
          {renderInput('PIN Code', 'pinCode', 'text', true)}
          {renderInput('Official Email', 'officialEmail', 'email', true)}
          {renderInput('Contact Number', 'contactNumber', 'text')}
          {renderInput('Website', 'website', 'url')}
        </div>
      </div>

      {/* Available Courses & Approved Intake */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-base font-semibold text-[#102A43]">
              Available Courses &amp; Approved Intake
            </h3>
            <p className="text-xs text-slate-500">
              Total Approved Intake:{' '}
              <strong className="text-[#102A43] tabular-nums">{computedTotalIntake} Seats</strong>
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Programme / Course Name</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">Approved Intake</th>
                {editing && <th className="px-4 py-3 text-right">Remove</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {(form?.availableCourses || []).map((course) => (
                <tr key={course.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-[#102A43]">{course.name}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#2563EB]">{course.level}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{course.shift}</td>
                  <td className="px-4 py-3 font-mono font-semibold tabular-nums">{course.intake}</td>
                  {editing && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveCourse(course.id)}
                        className="p-1.5 rounded text-[#DC2626] hover:bg-red-50"
                        aria-label="Remove course"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {editing && (
          <div className="bg-[#F5F7FA] border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-[#102A43] mb-1">
                New Programme Name
              </label>
              <input
                type="text"
                value={newCourse.name}
                onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                placeholder="e.g., B.Tech Cyber Security"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#102A43] mb-1">Level</label>
              <select
                value={newCourse.level}
                onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option>UG</option>
                <option>PG</option>
                <option>Diploma</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#102A43] mb-1">Intake</label>
              <input
                type="number"
                min={10}
                step={10}
                value={newCourse.intake}
                onChange={(e) => setNewCourse({ ...newCourse, intake: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={handleAddCourse}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-sm font-semibold"
              >
                <Plus className="h-4 w-4" /> Add Course
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
