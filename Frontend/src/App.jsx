import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth, getDefaultRouteForRole } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { ROLES } from './data/mockData';

import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';

import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ApprovalProcessPage from './pages/public/ApprovalProcessPage';
import GuidelinesPage from './pages/public/GuidelinesPage';
import ContactPage from './pages/public/ContactPage';

import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';

import InstitutionDashboard from './pages/portal/InstitutionDashboard';
import InstitutionProfilePage from './pages/portal/InstitutionProfilePage';
import ApplicationsListPage from './pages/portal/ApplicationsListPage';
import ApplicationFormPage from './pages/portal/ApplicationFormPage';
import DocumentsPage from './pages/portal/DocumentsPage';
import DeficienciesPage from './pages/portal/DeficienciesPage';
import OfficerScrutinyPage from './pages/portal/OfficerScrutinyPage';
import OfficialDashboard from './pages/portal/OfficialDashboard';
import EoAReportsPage from './pages/portal/EoAReportsPage';
import PaymentHistoryPage from './pages/portal/PaymentHistoryPage';
import NotificationsPage from './pages/portal/NotificationsPage';
import ReportsAnalyticsPage from './pages/portal/ReportsAnalyticsPage';
import SettingsPage from './pages/portal/SettingsPage';

function ProtectedRoute({ allowedRoles, children }) {
  const { currentUser } = useAuth();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getDefaultRouteForRole(currentUser.role)} replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppDataProvider>
            <Routes>
              {/* Public Website & Auth Pages */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/approval-process" element={<ApprovalProcessPage />} />
                <Route path="/guidelines" element={<GuidelinesPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
              </Route>

              {/* Institution Administrator Portal */}
              <Route
                path="/institution"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.INSTITUTION_ADMIN]}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<InstitutionDashboard />} />
                <Route path="profile" element={<InstitutionProfilePage />} />
                <Route path="applications" element={<ApplicationsListPage />} />
                <Route path="applications/new" element={<ApplicationFormPage />} />
                <Route path="applications/edit/:id" element={<ApplicationFormPage />} />
                <Route path="documents" element={<DocumentsPage />} />
                <Route path="deficiencies" element={<DeficienciesPage />} />
                <Route path="eoa-reports" element={<EoAReportsPage />} />
                <Route path="payments" element={<PaymentHistoryPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="analytics" element={<ReportsAnalyticsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Verification Officer Portal */}
              <Route
                path="/officer"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.VERIFICATION_OFFICER]}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="scrutiny" replace />} />
                <Route path="scrutiny" element={<OfficerScrutinyPage defaultTab="scrutiny" />} />
                <Route path="re-scrutiny" element={<OfficerScrutinyPage defaultTab="re-scrutiny" />} />
                <Route path="documents" element={<DocumentsPage />} />
                <Route path="deficiencies" element={<DeficienciesPage />} />
                <Route path="eoa-reports" element={<EoAReportsPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="analytics" element={<ReportsAnalyticsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* AICTE Official Portal (Demo) */}
              <Route
                path="/official"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.AICTE_OFFICIAL]}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<OfficialDashboard defaultSection="overview" />} />
                <Route path="institutions" element={<OfficialDashboard defaultSection="institutions" />} />
                <Route path="applications" element={<OfficialDashboard defaultSection="applications" />} />
                <Route path="workflow" element={<OfficialDashboard defaultSection="workflow" />} />
                <Route path="deficiencies" element={<DeficienciesPage />} />
                <Route path="eoa-reports" element={<EoAReportsPage />} />
                <Route path="payments" element={<PaymentHistoryPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="analytics" element={<ReportsAnalyticsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppDataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
