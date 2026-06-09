import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import ApplicationsPage from '../pages/ApplicationsPage';
import ResumePage from '../pages/ResumePage';
import CoverLetterPage from '../pages/CoverLetterPage';
import InterviewPrepPage from '../pages/InterviewPrepPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import ATSResumePage from '../pages/ATSResumePage';

const AppRouter = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes — wrapped in dashboard layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="applications" element={<ApplicationsPage />} />
        <Route path="resumes" element={<ResumePage />} />
        <Route path="ats-resume" element={<ATSResumePage />} />
        <Route path="cover-letter" element={<CoverLetterPage />} />
        <Route path="interview-prep" element={<InterviewPrepPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRouter;
