import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Save,
  Send,
  Plus,
  Trash2,
  Eye,
  FileCheck,
} from 'lucide-react';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { APPLICATION_TYPES } from '../../data/mockData';

const STEPS = [
  'Institution Details',
  'Programme Details',
  'Faculty Information',
  'Infrastructure Details',
  'Document Checklist',
  'Declaration',
  'Review & Submit',
];

export default function ApplicationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { institutions, applications, documents, saveApplication } = useAppData();
  const { showToast } = useToast();

  const instId = currentUser?.institutionId || 'inst-1';
  const institution = useMemo(
    () => institutions.find((i) => i.id === instId) || institutions[0],
    [institutions, instId]
  );

  const instDocs = useMemo(
    () => documents.filter((d) => d.institutionId === instId),
    [documents, instId]
  );

  const existingApp = useMemo(
    () => (id ? applications.find((a) => a.id === id) : null),
    [id, applications]
  );

  const [step, setStep] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [submittedApp, setSubmittedApp] = useState(null);

  const [form, setForm] = useState(() => {
    if (existingApp) return existingApp;
    return {
      institutionId: institution.id,
      institutionName: institution.name,
      type: APPLICATION_TYPES[0],
      academicYear: '2026-27',
      institutionDetails: {
        institutionName: institution.name,
        aictePermanentId: institution.aictePermanentId,
        institutionType: institution.type,
        state: institution.state,
        district: institution.district,
        headOfInstitution: institution.headOfInstitution,
        officialEmail: institution.officialEmail,
      },
      programmeDetails: (institution.availableCourses || []).slice(0, 2).map((c) => ({
        programme: c.name,
        level: c.level,
        currentIntake: c.intake,
        proposedIntake: c.intake,
        shift: c.shift,
      })),
      facultyInfo: {
        totalFaculty: 24,
        phdFaculty: 10,
        professors: 4,
        associateProfessors: 6,
        assistantProfessors: 14,
        studentFacultyRatio: '1:16',
        principalQualified: true,
      },
      infrastructureDetails: {
        totalLandAcres: '5.8',
        builtUpAreaSqm: '18450',
        classrooms: 28,
        laboratories: 20,
        libraryBooks: 22000,
        computerTerminals: 400,
        barrierFreeCampus: true,
        fireNocValidTill: '2027-08-30',
      },
      linkedDocumentIds: instDocs.slice(0, 3).map((d) => d.id),
      declaration: {
        acceptedCompliance: false,
        acceptedAccuracy: false,
        signatoryName: institution.headOfInstitution || '',
        signatoryDesignation: 'Principal / Director',
        declaredDate: new Date().toISOString().slice(0, 10),
      },
    };
  });

  useEffect(() => {
    if (existingApp) {
      setForm(existingApp);
    } else {
      setStep(0);
      setSubmittedApp(null);
      setForm({
        institutionId: institution.id,
        institutionName: institution.name,
        type: APPLICATION_TYPES[0],
        academicYear: '2026-27',
        institutionDetails: {
          institutionName: institution.name,
          aictePermanentId: institution.aictePermanentId,
          institutionType: institution.type,
          state: institution.state,
          district: institution.district,
          headOfInstitution: institution.headOfInstitution,
          officialEmail: institution.officialEmail,
        },
        programmeDetails: (institution.availableCourses || []).slice(0, 2).map((c) => ({
          programme: c.name,
          level: c.level,
          currentIntake: c.intake,
          proposedIntake: c.intake,
          shift: c.shift,
        })),
        facultyInfo: {
          totalFaculty: 24,
          phdFaculty: 10,
          professors: 4,
          associateProfessors: 6,
          assistantProfessors: 14,
          studentFacultyRatio: '1:16',
          principalQualified: true,
        },
        infrastructureDetails: {
          totalLandAcres: '5.8',
          builtUpAreaSqm: '18450',
          classrooms: 28,
          laboratories: 20,
          libraryBooks: 22000,
          computerTerminals: 400,
          barrierFreeCampus: true,
          fireNocValidTill: '2027-08-30',
        },
        linkedDocumentIds: instDocs.slice(0, 3).map((d) => d.id),
        declaration: {
          acceptedCompliance: false,
          acceptedAccuracy: false,
          signatoryName: institution.headOfInstitution || '',
          signatoryDesignation: 'Principal / Director',
          declaredDate: new Date().toISOString().slice(0, 10),
        },
      });
    }
  }, [existingApp, id, institution, instDocs]);

  const [newProg, setNewProg] = useState({
    programme: '',
    level: 'UG',
    currentIntake: 60,
    proposedIntake: 60,
    shift: '1st Shift',
  });

  const handleAddProgramme = () => {
    if (!newProg.programme.trim()) {
      showToast('Enter a programme name first.', 'warning');
      return;
    }
    setForm((prev) => ({
      ...prev,
      programmeDetails: [
        ...(prev.programmeDetails || []),
        {
          ...newProg,
          currentIntake: Number(newProg.currentIntake) || 0,
          proposedIntake: Number(newProg.proposedIntake) || 0,
        },
      ],
    }));
    setNewProg({ programme: '', level: 'UG', currentIntake: 60, proposedIntake: 60, shift: '1st Shift' });
  };

  const handleRemoveProgramme = (idx) => {
    setForm((prev) => ({
      ...prev,
      programmeDetails: prev.programmeDetails.filter((_, i) => i !== idx),
    }));
  };

  const toggleDocLink = (docId) => {
    setForm((prev) => {
      const current = prev.linkedDocumentIds || [];
      const exists = current.includes(docId);
      return {
        ...prev,
        linkedDocumentIds: exists ? current.filter((d) => d !== docId) : [...current, docId],
      };
    });
  };

  const handleSaveDraft = () => {
    const saved = saveApplication(form, false);
    setForm(saved);
    showToast(`Draft saved (${saved.referenceNumber}).`, 'success');
  };

  const handleSubmitFinal = () => {
    if (!form.programmeDetails?.length) {
      showToast('Please add at least one programme in Step 2.', 'error');
      setStep(1);
      return;
    }
    if (!form.declaration?.acceptedCompliance || !form.declaration?.acceptedAccuracy || !form.declaration?.signatoryName?.trim()) {
      showToast('Please complete the declaration checkboxes and signatory name in Step 6.', 'error');
      setStep(5);
      return;
    }
    const submitted = saveApplication(form, true);
    setSubmittedApp(submitted);
    showToast(
      `Application ${submitted.referenceNumber} submitted in prototype workflow!`,
      'success'
    );
  };

  if (submittedApp) {
    return (
      <div className="max-w-2xl mx-auto sv-card bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center space-y-5">
        <div className="h-14 w-14 rounded-full bg-emerald-50 border border-emerald-200 text-[#16A34A] flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div className="space-y-1.5">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-semibold">
            Demo Submission Confirmed
          </span>
          <h2 className="text-2xl font-bold text-[#102A43]">Application Submitted Successfully</h2>
          <p className="text-sm text-slate-600">
            Your application has been logged in browser state and queued for Verification Officer Scrutiny (Demo).
          </p>
        </div>

        <div className="bg-[#F5F7FA] border border-slate-200 rounded-xl p-5 text-left text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500">Demo Reference Number:</span>
            <span className="font-mono font-bold text-[#102A43] text-sm">
              {submittedApp.referenceNumber}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Application Type:</span>
            <span className="font-semibold text-[#102A43]">{submittedApp.type}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Current Status:</span>
            <StatusBadge status={submittedApp.status} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/institution/applications')}
            className="px-5 py-2.5 rounded-lg bg-[#102A43] text-white text-sm font-semibold hover:bg-[#1E3A5F]"
          >
            View My Applications
          </button>
          <button
            type="button"
            onClick={() => {
              setSubmittedApp(null);
              setStep(0);
            }}
            className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
          >
            Start Another Application
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#102A43] sv-text-primary">
            {existingApp ? `Edit Application (${existingApp.referenceNumber})` : 'New Institutional Application'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete all 7 sections below. Save drafts anytime before submitting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#102A43]"
          >
            <Eye className="h-4 w-4" /> Preview Application
          </button>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#2563EB] bg-blue-50 hover:bg-blue-100 text-xs font-semibold text-[#2563EB]"
          >
            <Save className="h-4 w-4" /> Save as Draft
          </button>
        </div>
      </div>

      {/* 7-Step Progress Indicator */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-4 shadow-sm overflow-x-auto">
        <div className="flex items-center min-w-[680px] gap-2">
          {STEPS.map((label, idx) => {
            const active = idx === step;
            const done = idx < step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                className={`flex-1 flex items-center gap-2 p-2 rounded-lg text-left transition-colors ${
                  active
                    ? 'bg-[#102A43] text-white'
                    : done
                    ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span
                  className={`h-6 w-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : done
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="text-xs font-semibold leading-tight line-clamp-2">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
        {/* Step 1: Institution Details */}
        {step === 0 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#102A43] border-b border-slate-200 pb-2">
              1. Application Type &amp; Institution Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Application Type <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {APPLICATION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Academic Year <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="2026-27">2026-27</option>
                  <option value="2027-28">2027-28</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Institution Name
                </label>
                <input
                  type="text"
                  value={form.institutionDetails.institutionName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      institutionName: e.target.value,
                      institutionDetails: { ...form.institutionDetails, institutionName: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  AICTE Permanent ID
                </label>
                <input
                  type="text"
                  value={form.institutionDetails.aictePermanentId}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      institutionDetails: { ...form.institutionDetails, aictePermanentId: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Head of Institution
                </label>
                <input
                  type="text"
                  value={form.institutionDetails.headOfInstitution}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      institutionDetails: { ...form.institutionDetails, headOfInstitution: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Official Email
                </label>
                <input
                  type="email"
                  value={form.institutionDetails.officialEmail}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      institutionDetails: { ...form.institutionDetails, officialEmail: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Programme Details */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#102A43] border-b border-slate-200 pb-2">
              2. Programme &amp; Intake Details
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Programme</th>
                    <th className="px-4 py-2.5">Level</th>
                    <th className="px-4 py-2.5">Current Intake</th>
                    <th className="px-4 py-2.5">Proposed Intake</th>
                    <th className="px-4 py-2.5 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(form.programmeDetails || []).map((p, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2.5 font-medium text-[#102A43]">{p.programme}</td>
                      <td className="px-4 py-2.5 text-xs">{p.level}</td>
                      <td className="px-4 py-2.5 font-mono">{p.currentIntake}</td>
                      <td className="px-4 py-2.5 font-mono font-semibold text-[#2563EB]">
                        {p.proposedIntake}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveProgramme(idx)}
                          className="p-1 text-[#DC2626] hover:bg-red-50 rounded"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-[#F5F7FA] border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-5">
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Programme Name</label>
                <input
                  type="text"
                  value={newProg.programme}
                  onChange={(e) => setNewProg({ ...newProg, programme: e.target.value })}
                  placeholder="e.g., B.Tech Data Science"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Level</label>
                <select
                  value={newProg.level}
                  onChange={(e) => setNewProg({ ...newProg, level: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option>UG</option>
                  <option>PG</option>
                  <option>Diploma</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Proposed</label>
                <input
                  type="number"
                  min={0}
                  step={30}
                  value={newProg.proposedIntake}
                  onChange={(e) => setNewProg({ ...newProg, proposedIntake: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div className="sm:col-span-3">
                <button
                  type="button"
                  onClick={handleAddProgramme}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#102A43] text-white text-sm font-semibold hover:bg-[#1E3A5F]"
                >
                  <Plus className="h-4 w-4" /> Add Programme
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Faculty Information */}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#102A43] border-b border-slate-200 pb-2">
              3. Faculty Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Total Regular Faculty', key: 'totalFaculty' },
                { label: 'PhD Qualified Faculty', key: 'phdFaculty' },
                { label: 'Professors', key: 'professors' },
                { label: 'Associate Professors', key: 'associateProfessors' },
                { label: 'Assistant Professors', key: 'assistantProfessors' },
              ].map((item) => (
                <div key={item.key}>
                  <label className="block text-xs font-semibold text-[#102A43] mb-1">{item.label}</label>
                  <input
                    type="number"
                    min={0}
                    value={form.facultyInfo[item.key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        facultyInfo: { ...form.facultyInfo, [item.key]: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Student-Faculty Ratio
                </label>
                <input
                  type="text"
                  value={form.facultyInfo.studentFacultyRatio}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      facultyInfo: { ...form.facultyInfo, studentFacultyRatio: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.facultyInfo.principalQualified}
                onChange={(e) =>
                  setForm({
                    ...form,
                    facultyInfo: { ...form.facultyInfo, principalQualified: e.target.checked },
                  })
                }
                className="rounded border-slate-300 text-[#2563EB]"
              />
              Full-time Principal / Director meets sample qualification &amp; experience norms.
            </label>
          </div>
        )}

        {/* Step 4: Infrastructure Details */}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#102A43] border-b border-slate-200 pb-2">
              4. Infrastructure Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Land (Acres)', key: 'totalLandAcres', type: 'text' },
                { label: 'Built-up Area (Sq.m)', key: 'builtUpAreaSqm', type: 'text' },
                { label: 'Classrooms', key: 'classrooms', type: 'number' },
                { label: 'Laboratories', key: 'laboratories', type: 'number' },
                { label: 'Library Volumes', key: 'libraryBooks', type: 'number' },
                { label: 'Computer Terminals', key: 'computerTerminals', type: 'number' },
                { label: 'Fire NOC Valid Till', key: 'fireNocValidTill', type: 'date' },
              ].map((item) => (
                <div key={item.key}>
                  <label className="block text-xs font-semibold text-[#102A43] mb-1">{item.label}</label>
                  <input
                    type={item.type}
                    value={form.infrastructureDetails[item.key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        infrastructureDetails: {
                          ...form.infrastructureDetails,
                          [item.key]: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.infrastructureDetails.barrierFreeCampus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    infrastructureDetails: {
                      ...form.infrastructureDetails,
                      barrierFreeCampus: e.target.checked,
                    },
                  })
                }
                className="rounded border-slate-300 text-[#2563EB]"
              />
              Campus provides ramps, lifts, tactile signage, and barrier-free washrooms.
            </label>
          </div>
        )}

        {/* Step 5: Document Checklist */}
        {step === 4 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#102A43] border-b border-slate-200 pb-2">
              5. Statutory Document Checklist (Attach from Vault)
            </h3>
            <p className="text-xs text-slate-500">
              Select documents from your institutional Document Management vault to attach with this application dossier.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {instDocs.map((doc) => {
                const checked = (form.linkedDocumentIds || []).includes(doc.id);
                return (
                  <label
                    key={doc.id}
                    className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                      checked ? 'border-[#2563EB] bg-blue-50/40' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDocLink(doc.id)}
                      className="mt-1 rounded border-slate-300 text-[#2563EB]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#102A43] truncate">{doc.title}</p>
                        <StatusBadge status={doc.status} />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {doc.category} • {doc.fileName}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 6: Declaration */}
        {step === 5 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#102A43] border-b border-slate-200 pb-2">
              6. Institutional Declaration (Demo Prototype)
            </h3>
            <div className="bg-[#F5F7FA] border border-slate-200 rounded-xl p-4 space-y-3 text-sm text-[#334155]">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.declaration.acceptedCompliance}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      declaration: { ...form.declaration, acceptedCompliance: e.target.checked },
                    })
                  }
                  className="mt-1 rounded border-slate-300 text-[#2563EB]"
                />
                <span>
                  I confirm that the institution particulars, faculty figures, and infrastructure metrics entered above represent sample data for this SmartVerify frontend demonstration.
                </span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.declaration.acceptedAccuracy}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      declaration: { ...form.declaration, acceptedAccuracy: e.target.checked },
                    })
                  }
                  className="mt-1 rounded border-slate-300 text-[#2563EB]"
                />
                <span>
                  I understand this simulated submission generates a demo reference number locally and does not submit data to an external portal.
                </span>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">
                  Authorized Signatory Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  type="text"
                  value={form.declaration.signatoryName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      declaration: { ...form.declaration, signatoryName: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Designation</label>
                <input
                  type="text"
                  value={form.declaration.signatoryDesignation}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      declaration: { ...form.declaration, signatoryDesignation: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102A43] mb-1">Date</label>
                <input
                  type="date"
                  value={form.declaration.declaredDate}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      declaration: { ...form.declaration, declaredDate: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 7: Review & Submit */}
        {step === 6 && (
          <div className="space-y-5">
            <h3 className="text-base font-bold text-[#102A43] border-b border-slate-200 pb-2">
              7. Review &amp; Submit Application
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs bg-[#F5F7FA] border border-slate-200 rounded-xl p-4">
              <div>
                <p className="text-slate-500">Application Type</p>
                <p className="font-semibold text-[#102A43] mt-0.5">{form.type}</p>
              </div>
              <div>
                <p className="text-slate-500">Academic Year</p>
                <p className="font-semibold text-[#102A43] mt-0.5">{form.academicYear}</p>
              </div>
              <div>
                <p className="text-slate-500">Programmes Attached</p>
                <p className="font-semibold text-[#102A43] mt-0.5">
                  {form.programmeDetails?.length || 0} Programme(s)
                </p>
              </div>
              <div>
                <p className="text-slate-500">Faculty Strength</p>
                <p className="font-semibold text-[#102A43] mt-0.5">
                  {form.facultyInfo.totalFaculty} Total ({form.facultyInfo.phdFaculty} PhD)
                </p>
              </div>
              <div>
                <p className="text-slate-500">Linked Documents</p>
                <p className="font-semibold text-[#102A43] mt-0.5">
                  {form.linkedDocumentIds?.length || 0} Attached
                </p>
              </div>
              <div>
                <p className="text-slate-500">Declaration Signatory</p>
                <p className="font-semibold text-[#102A43] mt-0.5">
                  {form.declaration.signatoryName || 'Not entered'}
                </p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3 text-xs text-blue-900">
              <FileCheck className="h-5 w-5 text-[#2563EB] shrink-0" />
              <span>
                Submitting will generate a demo reference number, log a simulated fee entry, and make this application visible in the Verification Officer Scrutiny Workbench.
              </span>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>

          <div className="flex items-center gap-2.5">
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-sm font-semibold"
              >
                Next Step <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitFinal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm"
              >
                <Send className="h-4 w-4" /> Submit Application (Demo)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Application Draft Preview"
        subtitle={`${form.type} • ${form.academicYear}`}
      >
        <div className="space-y-3 text-xs text-slate-700">
          <p>
            <strong>Institution:</strong> {form.institutionDetails.institutionName}
          </p>
          <p>
            <strong>Programmes ({form.programmeDetails?.length}):</strong>{' '}
            {form.programmeDetails?.map((p) => `${p.programme} (${p.proposedIntake})`).join(', ')}
          </p>
          <p>
            <strong>Faculty:</strong> {form.facultyInfo.totalFaculty} Total, {form.facultyInfo.phdFaculty} PhD, Ratio{' '}
            {form.facultyInfo.studentFacultyRatio}
          </p>
          <p>
            <strong>Infrastructure:</strong> {form.infrastructureDetails.totalLandAcres} Acres,{' '}
            {form.infrastructureDetails.builtUpAreaSqm} Sq.m, {form.infrastructureDetails.classrooms} Classrooms
          </p>
          <p>
            <strong>Documents Attached:</strong> {form.linkedDocumentIds?.length || 0} item(s)
          </p>
        </div>
      </Modal>
    </div>
  );
}
