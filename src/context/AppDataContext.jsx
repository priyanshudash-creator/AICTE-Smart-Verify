import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_CHECKLIST_ITEMS,
  INITIAL_APPLICATIONS,
  INITIAL_DEFICIENCIES,
  INITIAL_DOCUMENTS,
  INITIAL_EOA_REPORTS,
  INITIAL_INSTITUTIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
} from '../data/mockData';

const AppDataContext = createContext(null);

const KEYS = {
  INSTITUTIONS: 'sv_institutions',
  APPLICATIONS: 'sv_applications',
  DOCUMENTS: 'sv_documents',
  DEFICIENCIES: 'sv_deficiencies',
  EOA_REPORTS: 'sv_eoa_reports',
  PAYMENTS: 'sv_payments',
  NOTIFICATIONS: 'sv_notifications',
  CONTACTS: 'sv_contact_messages',
  SETTINGS: 'sv_settings',
};

const DEFAULT_SETTINGS = {
  theme: 'light',
  density: 'comfortable',
  pageSize: 6,
  defaultLanding: 'dashboard',
  language: 'English (India)',
  notifications: {
    emailDemo: true,
    deficiencyAlerts: true,
    deadlineReminders: true,
    scrutinyUpdates: true,
  },
};

function readKey(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeKey(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully ignore if browser storage quota is exceeded
  }
}

function getTypeCode(type) {
  if (type.includes('EoA')) return 'EOA';
  if (type.includes('New')) return 'NEW';
  if (type.includes('Intake')) return 'INT';
  if (type.includes('Closure')) return 'CLS';
  if (type.includes('Modification')) return 'MOD';
  return 'OTH';
}

function getDefaultFee(type) {
  if (type.includes('EoA')) return 100000;
  if (type.includes('New')) return 150000;
  if (type.includes('Intake')) return 75000;
  if (type.includes('Closure')) return 50000;
  if (type.includes('Modification')) return 25000;
  return 35000;
}

export function AppDataProvider({ children }) {
  const [institutions, setInstitutions] = useState(() => readKey(KEYS.INSTITUTIONS, INITIAL_INSTITUTIONS));
  const [applications, setApplications] = useState(() => readKey(KEYS.APPLICATIONS, INITIAL_APPLICATIONS));
  const [documents, setDocuments] = useState(() => readKey(KEYS.DOCUMENTS, INITIAL_DOCUMENTS));
  const [deficiencies, setDeficiencies] = useState(() => readKey(KEYS.DEFICIENCIES, INITIAL_DEFICIENCIES));
  const [eoaReports, setEoaReports] = useState(() => readKey(KEYS.EOA_REPORTS, INITIAL_EOA_REPORTS));
  const [payments, setPayments] = useState(() => readKey(KEYS.PAYMENTS, INITIAL_PAYMENTS));
  const [notifications, setNotifications] = useState(() => readKey(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS));
  const [contactMessages, setContactMessages] = useState(() => readKey(KEYS.CONTACTS, []));
  const [settings, setSettings] = useState(() => readKey(KEYS.SETTINGS, DEFAULT_SETTINGS));

  // In-memory object URL cache for large files selected in current session
  const sessionFileUrls = useRef({});

  useEffect(() => writeKey(KEYS.INSTITUTIONS, institutions), [institutions]);
  useEffect(() => writeKey(KEYS.APPLICATIONS, applications), [applications]);
  useEffect(() => writeKey(KEYS.DOCUMENTS, documents), [documents]);
  useEffect(() => writeKey(KEYS.DEFICIENCIES, deficiencies), [deficiencies]);
  useEffect(() => writeKey(KEYS.EOA_REPORTS, eoaReports), [eoaReports]);
  useEffect(() => writeKey(KEYS.PAYMENTS, payments), [payments]);
  useEffect(() => writeKey(KEYS.NOTIFICATIONS, notifications), [notifications]);
  useEffect(() => writeKey(KEYS.CONTACTS, contactMessages), [contactMessages]);
  useEffect(() => writeKey(KEYS.SETTINGS, settings), [settings]);

  const pushNotification = (title, message, category = 'Application') => {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      message,
      category,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      read: false,
      targetRole: 'All',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Institution actions
  const updateInstitution = (institutionId, updates) => {
    setInstitutions((prev) =>
      prev.map((inst) => (inst.id === institutionId ? { ...inst, ...updates } : inst))
    );
  };

  const updateInstitutionRegStatus = (institutionId, registrationStatus) => {
    setInstitutions((prev) =>
      prev.map((inst) => (inst.id === institutionId ? { ...inst, registrationStatus } : inst))
    );
    pushNotification(
      'Institution status updated',
      `Institution registration updated to ${registrationStatus}.`,
      'Application'
    );
  };

  // Application actions
  const saveApplication = (appPayload, submitNow = false) => {
    const today = new Date().toISOString().slice(0, 10);
    const existing = appPayload.id ? applications.find((a) => a.id === appPayload.id) : null;

    const code = getTypeCode(appPayload.type || 'EoA');
    const randomNum = Math.floor(1200 + Math.random() * 8700);
    const referenceNumber =
      existing?.referenceNumber && !existing.referenceNumber.startsWith('DRAFT-')
        ? existing.referenceNumber
        : submitNow
        ? `SV-2026-${code}-${randomNum}`
        : existing?.referenceNumber || `DRAFT-2026-${code}-${randomNum}`;

    const nextStatus = submitNow ? 'Submitted' : existing?.status === 'Deficiency Raised' ? 'Deficiency Raised' : 'Draft';
    const nextScrutiny = submitNow ? 'Awaiting Scrutiny' : existing?.scrutinyStatus || 'Not Submitted';

    const record = {
      ...appPayload,
      id: existing?.id || `app-${Date.now()}`,
      referenceNumber,
      status: nextStatus,
      scrutinyStatus: nextScrutiny,
      submittedDate: submitNow ? today : existing?.submittedDate || null,
      lastUpdated: today,
      deadline: appPayload.deadline || '2026-12-30',
      feeAmount: appPayload.feeAmount || getDefaultFee(appPayload.type || ''),
      checklist: existing?.checklist || DEFAULT_CHECKLIST_ITEMS.map((item) => ({ ...item })),
      officerRemarks: existing?.officerRemarks || '',
    };

    if (existing) {
      setApplications((prev) => prev.map((a) => (a.id === existing.id ? record : a)));
    } else {
      setApplications((prev) => [record, ...prev]);
    }

    if (submitNow) {
      pushNotification(
        'Application submitted successfully',
        `Application ${referenceNumber} (${record.type}) has been submitted for demo scrutiny.`,
        'Application'
      );

      // Add a simulated payment record if none exists for this application
      setPayments((prev) => {
        const hasPay = prev.some((p) => p.applicationRef === referenceNumber);
        if (hasPay) return prev;
        return [
          {
            id: `pay-${Date.now()}`,
            paymentRef: `TXN-DEMO-2026-${Math.floor(1000 + Math.random() * 8999)}`,
            applicationRef: referenceNumber,
            institutionId: record.institutionId,
            institutionName: record.institutionName,
            paymentDate: today,
            amount: record.feeAmount,
            status: 'Successful (Demo)',
            transactionType: `${record.type} Fee (Demo)`,
            paymentMode: 'Simulated Portal Payment',
          },
          ...prev,
        ];
      });
    }

    return record;
  };

  const deleteApplication = (appId) => {
    setApplications((prev) => prev.filter((a) => a.id !== appId));
  };

  // Document actions
  const registerSessionFile = (docId, file) => {
    if (!file) return null;
    const objectUrl = URL.createObjectURL(file);
    sessionFileUrls.current[docId] = objectUrl;
    return objectUrl;
  };

  const getDocumentPreviewUrl = (doc) => {
    return sessionFileUrls.current[doc.id] || doc.previewUrl || null;
  };

  const addDocument = (docPayload, fileObj = null) => {
    const id = `doc-${Date.now()}`;
    if (fileObj) {
      registerSessionFile(id, fileObj);
    }
    const newDoc = {
      id,
      uploadedAt: new Date().toISOString().slice(0, 10),
      status: docPayload.status || 'Uploaded',
      remarks: docPayload.remarks || 'Uploaded in browser prototype session.',
      isDraft: Boolean(docPayload.isDraft),
      ...docPayload,
    };
    setDocuments((prev) => [newDoc, ...prev]);
    return newDoc;
  };

  const replaceDocument = (docId, updates, fileObj = null) => {
    if (fileObj) {
      registerSessionFile(docId, fileObj);
    }
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              ...updates,
              uploadedAt: new Date().toISOString().slice(0, 10),
              status: 'Pending Review',
            }
          : d
      )
    );
  };

  const deleteDocument = (docId) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  const updateDocumentStatus = (docId, status, remarks) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status, remarks: remarks ?? d.remarks } : d))
    );
  };

  // Deficiency actions (Institution side)
  const markDeficiencyUnderCorrection = (defId) => {
    const today = new Date().toISOString().slice(0, 10);
    setDeficiencies((prev) =>
      prev.map((def) =>
        def.id === defId
          ? {
              ...def,
              status: 'Under Correction',
              history: [
                ...(def.history || []),
                { date: today, actor: 'Institution Administrator', action: 'Marked as Under Correction' },
              ],
            }
          : def
      )
    );
  };

  const submitDeficiencyResponse = (defId, responseNotes, correctedDocName = '') => {
    const today = new Date().toISOString().slice(0, 10);
    let targetAppId = null;
    let targetRef = '';

    setDeficiencies((prev) =>
      prev.map((def) => {
        if (def.id !== defId) return def;
        targetAppId = def.applicationId;
        targetRef = def.applicationRef;
        return {
          ...def,
          status: 'Resubmitted',
          responseNotes,
          correctedDocName: correctedDocName || def.correctedDocName,
          history: [
            ...(def.history || []),
            {
              date: today,
              actor: 'Institution Administrator',
              action: correctedDocName
                ? `Submitted compliance response with file (${correctedDocName})`
                : 'Submitted compliance response',
            },
          ],
        };
      })
    );

    if (targetAppId) {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === targetAppId
            ? {
                ...app,
                status: 'Resubmitted',
                scrutinyStatus: 'Re-Scrutiny Pending',
                lastUpdated: today,
              }
            : app
        )
      );
      pushNotification(
        'Deficiency response resubmitted',
        `Correction response submitted for ${targetRef}. Application queued for Re-Scrutiny (Demo).`,
        'Deficiency'
      );
    }
  };

  // Verification Officer Scrutiny & Re-Scrutiny actions
  const updateScrutinyChecklist = (appId, checklist, officerRemarks) => {
    const today = new Date().toISOString().slice(0, 10);
    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              checklist,
              officerRemarks,
              status: app.status === 'Submitted' ? 'Under Scrutiny' : app.status,
              scrutinyStatus: app.scrutinyStatus === 'Awaiting Scrutiny' ? 'Under Scrutiny' : app.scrutinyStatus,
              lastUpdated: today,
            }
          : app
      )
    );
  };

  const addDeficiencyFromScrutiny = (appId, { title, category, description, deadline, officerName }) => {
    const today = new Date().toISOString().slice(0, 10);
    const app = applications.find((a) => a.id === appId);
    if (!app) return;

    const newDef = {
      id: `def-${Date.now()}`,
      applicationId: app.id,
      applicationRef: app.referenceNumber,
      institutionId: app.institutionId,
      institutionName: app.institutionName,
      category: category || 'Other Supporting Documents',
      title,
      description,
      dateRaised: today,
      deadline: deadline || '2026-12-20',
      status: 'Open',
      raisedBy: officerName || 'Verification Officer (Demo)',
      responseNotes: '',
      correctedDocName: '',
      history: [{ date: today, actor: officerName || 'Verification Officer (Demo)', action: 'Deficiency raised' }],
    };

    setDeficiencies((prev) => [newDef, ...prev]);
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'Deficiency Raised',
              scrutinyStatus: 'Deficiency Raised',
              lastUpdated: today,
            }
          : a
      )
    );

    pushNotification(
      'New deficiency report received',
      `${title} raised on ${app.referenceNumber}. Deadline: ${newDef.deadline}.`,
      'Deficiency'
    );
  };

  const requestCorrectionFromScrutiny = (appId, remarks) => {
    const today = new Date().toISOString().slice(0, 10);
    const app = applications.find((a) => a.id === appId);
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'Deficiency Raised',
              scrutinyStatus: 'Correction Requested',
              officerRemarks: remarks || a.officerRemarks,
              lastUpdated: today,
            }
          : a
      )
    );
    if (app) {
      pushNotification(
        'Document correction required',
        `Verification Officer requested corrections for ${app.referenceNumber}.`,
        'Document'
      );
    }
  };

  const markApplicationReviewed = (appId, remarks) => {
    const today = new Date().toISOString().slice(0, 10);
    const app = applications.find((a) => a.id === appId);
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'Reviewed (Demo)',
              scrutinyStatus: 'Reviewed (Demo)',
              officerRemarks: remarks || a.officerRemarks,
              lastUpdated: today,
            }
          : a
      )
    );
    if (app) {
      pushNotification(
        'Application status updated',
        `${app.referenceNumber} marked Reviewed (Demo) by Verification Officer and forwarded to Official review.`,
        'Application'
      );
    }
  };

  const resolveDeficiencyInReScrutiny = (defId, officerNote) => {
    const today = new Date().toISOString().slice(0, 10);
    setDeficiencies((prev) =>
      prev.map((def) =>
        def.id === defId
          ? {
              ...def,
              status: 'Resolved (Demo)',
              history: [
                ...(def.history || []),
                {
                  date: today,
                  actor: 'Verification Officer (Demo)',
                  action: officerNote ? `Marked Resolved (Demo): ${officerNote}` : 'Marked Resolved (Demo) in Re-Scrutiny',
                },
              ],
            }
          : def
      )
    );
  };

  const reopenDeficiencyInReScrutiny = (defId, officerNote) => {
    const today = new Date().toISOString().slice(0, 10);
    setDeficiencies((prev) =>
      prev.map((def) =>
        def.id === defId
          ? {
              ...def,
              status: 'Open',
              history: [
                ...(def.history || []),
                {
                  date: today,
                  actor: 'Verification Officer (Demo)',
                  action: officerNote ? `Re-opened in Re-Scrutiny: ${officerNote}` : 'Additional clarification requested',
                },
              ],
            }
          : def
      )
    );
  };

  // AICTE Official actions
  const approveApplicationOfficial = (appId, note = 'Approved in simulated Official Directorate review.') => {
    const today = new Date().toISOString().slice(0, 10);
    const app = applications.find((a) => a.id === appId);
    if (!app) return;

    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'Approved (Demo)',
              scrutinyStatus: 'Approved (Demo)',
              officerRemarks: note,
              lastUpdated: today,
            }
          : a
      )
    );

    setEoaReports((prev) => {
      const exists = prev.some((r) => r.applicationRef === app.referenceNumber);
      if (exists) {
        return prev.map((r) =>
          r.applicationRef === app.referenceNumber
            ? { ...r, approvalStatus: 'Approved (Demo)', reportDate: today, summaryNote: note }
            : r
        );
      }
      const totalIntake = (app.programmeDetails || []).reduce(
        (sum, p) => sum + Number(p.proposedIntake ?? p.currentIntake ?? 0),
        0
      );
      return [
        {
          id: `eoa-${Date.now()}`,
          institutionId: app.institutionId,
          institutionName: app.institutionName,
          aictePermanentId: app.institutionDetails?.aictePermanentId || 'SV-PID-DEMO',
          applicationRef: app.referenceNumber,
          academicYear: app.academicYear || '2026-27',
          approvalStatus: 'Approved (Demo)',
          reportDate: today,
          totalApprovedIntake: totalIntake || 120,
          programmes: (app.programmeDetails || []).map((p) => ({
            name: p.programme,
            level: p.level,
            intake: Number(p.proposedIntake ?? p.currentIntake ?? 0),
          })),
          summaryNote: note,
        },
        ...prev,
      ];
    });

    pushNotification(
      'Application status updated',
      `${app.referenceNumber} has been marked Approved (Demo) and an EoA Report was generated.`,
      'Application'
    );
  };

  // Payment actions
  const simulatePayPending = (paymentId) => {
    const today = new Date().toISOString().slice(0, 10);
    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'Successful (Demo)',
              paymentDate: today,
              paymentMode: 'Simulated Portal Payment',
              paymentRef: `TXN-DEMO-2026-${Math.floor(1000 + Math.random() * 8999)}`,
            }
          : p
      )
    );
  };

  // Notifications actions
  const markNotificationRead = (notifId) => {
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (notifId) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notifId));
  };

  // Contact messages
  const addContactMessage = (payload) => {
    const item = {
      id: `msg-${Date.now()}`,
      ...payload,
      submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setContactMessages((prev) => [item, ...prev]);
    return item;
  };

  // Settings
  const updateSettings = (partial) => {
    setSettings((prev) => ({
      ...prev,
      ...partial,
      notifications: partial.notifications
        ? { ...prev.notifications, ...partial.notifications }
        : prev.notifications,
    }));
  };

  const resetDemoData = () => {
    setInstitutions(INITIAL_INSTITUTIONS);
    setApplications(INITIAL_APPLICATIONS);
    setDocuments(INITIAL_DOCUMENTS);
    setDeficiencies(INITIAL_DEFICIENCIES);
    setEoaReports(INITIAL_EOA_REPORTS);
    setPayments(INITIAL_PAYMENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setContactMessages([]);
    setSettings(DEFAULT_SETTINGS);
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  };

  return (
    <AppDataContext.Provider
      value={{
        institutions,
        applications,
        documents,
        deficiencies,
        eoaReports,
        payments,
        notifications,
        contactMessages,
        settings,
        updateInstitution,
        updateInstitutionRegStatus,
        saveApplication,
        deleteApplication,
        addDocument,
        replaceDocument,
        deleteDocument,
        updateDocumentStatus,
        getDocumentPreviewUrl,
        markDeficiencyUnderCorrection,
        submitDeficiencyResponse,
        updateScrutinyChecklist,
        addDeficiencyFromScrutiny,
        requestCorrectionFromScrutiny,
        markApplicationReviewed,
        resolveDeficiencyInReScrutiny,
        reopenDeficiencyInReScrutiny,
        approveApplicationOfficial,
        simulatePayPending,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        addContactMessage,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
