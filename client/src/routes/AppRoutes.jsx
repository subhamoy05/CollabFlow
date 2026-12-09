import React, { lazy, Suspense } from 'react';
import { Spinner } from '../components/common/Spinner';
import { Routes, Route, Navigate } from 'react-router-dom';

// Public & Auth Pages






// Protected App Pages
import { AppLayout } from '../components/layout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';












// Error Pages



const LandingPage = lazy(() => import('../pages/LandingPage').then(module => ({ default: module.LandingPage })));
const LoginPage = lazy(() => import('../pages/auth/LoginPage').then(module => ({ default: module.LoginPage })));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage').then(module => ({ default: module.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage').then(module => ({ default: module.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage').then(module => ({ default: module.ResetPasswordPage })));
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage').then(module => ({ default: module.DashboardPage })));
const ProjectsPage = lazy(() => import('../pages/projects/ProjectsPage').then(module => ({ default: module.ProjectsPage })));
const ProjectBoardPage = lazy(() => import('../pages/projects/ProjectBoardPage').then(module => ({ default: module.ProjectBoardPage })));
const MyTasksPage = lazy(() => import('../pages/tasks/MyTasksPage').then(module => ({ default: module.MyTasksPage })));
const ChatPage = lazy(() => import('../pages/chat/ChatPage').then(module => ({ default: module.ChatPage })));
const CalendarPage = lazy(() => import('../pages/calendar/CalendarPage').then(module => ({ default: module.CalendarPage })));
const SprintsPage = lazy(() => import('../pages/sprints/SprintsPage').then(module => ({ default: module.SprintsPage })));
const ReportsPage = lazy(() => import('../pages/reports/ReportsPage').then(module => ({ default: module.ReportsPage })));
const NotificationsPage = lazy(() => import('../pages/notifications/NotificationsPage').then(module => ({ default: module.NotificationsPage })));
const SettingsPage = lazy(() => import('../pages/settings/SettingsPage').then(module => ({ default: module.SettingsPage })));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage').then(module => ({ default: module.AdminDashboardPage })));
const NotFoundPage = lazy(() => import('../pages/errors/NotFoundPage').then(module => ({ default: module.NotFoundPage })));
const ForbiddenPage = lazy(() => import('../pages/errors/ForbiddenPage').then(module => ({ default: module.ForbiddenPage })));

const DailyFlowPage = lazy(() => import('../pages/FlowPages').then(module => ({ default: module.DailyFlowPage })));
const FlowMapPage = lazy(() => import('../pages/FlowPages').then(module => ({ default: module.FlowMapPage })));
const ProjectReplayPage = lazy(() => import('../pages/FlowPages').then(module => ({ default: module.ProjectReplayPage })));
const ProjectTimelinePage = lazy(() => import('../pages/FlowPages').then(module => ({ default: module.ProjectTimelinePage })));
const OnboardingPage = lazy(() => import('../pages/auth/OnboardingPage').then(module => ({ default: module.OnboardingPage })));
const InvitationPage = lazy(() => import('../pages/auth/OnboardingPage').then(module => ({ default: module.InvitationPage })));

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="min-h-[50vh] grid place-items-center" role="status" aria-label="Loading page"><Spinner /></div>}>
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/invitations/accept" element={<InvitationPage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />

      {/* Authenticated Workspace Pages */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:projectId/board" element={<ProjectBoardPage />} />
        <Route path="projects/:projectId/chat" element={<ChatPage />} />
        <Route path="onboarding" element={<OnboardingPage />} />
        <Route path="daily" element={<DailyFlowPage />} />
        <Route path="projects/:projectId/map" element={<FlowMapPage />} />
        <Route path="projects/:projectId/replay" element={<ProjectReplayPage />} />
        <Route path="projects/:projectId/timeline" element={<ProjectTimelinePage />} />
        <Route path="tasks" element={<MyTasksPage />} />
        <Route path="chat" element={<ChatPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="sprints" element={<SprintsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />

        {/* Global Administrator Only */}
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
      </Route>

      {/* 404 Catch All */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
  );
}
