import { GoogleOAuthProvider } from '@react-oauth/google';
import React, { Suspense, lazy } from "react";
import { Toaster } from "react-hot-toast";
import { Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/client/AuthContext";
import { ErrorProvider } from "./context/client/ErrorContext";
import { ThemeProvider } from "./context/client/ThemeContext";
import { UserProfileProvider } from "./context/client/UserProfileContext";

import ErrorBoundary from "./components/client/shared/ErrorBoundary/ErrorBoundary";
import LoadingSpinner from "./components/client/ui/Loader/LoadingSpinner";
import AuthLayout from "./layouts/AuthLayout/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout/DashboardLayout";
import MainLayout from "./layouts/MainLayout/MainLayout";

import RootRedirect from "./components/client/shared/RootRedirect/RootRedirect";
import Backtop from "./components/employee/Backtop";
import Scrolltop from "./components/employee/Scrolltotop";
import { useAuth } from "./hooks/client/useAuth";

import "./App.css";
import "./i18n";

// Lazy-loaded components
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupUserType = lazy(() => import("./pages/SignupUserType"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const ForgotPassword = lazy(() => import("./components/client/features/auth/ForgotPassword/ForgotPassword"));
const ResetPassword = lazy(() => import("./components/client/features/auth/ResetPassword/ResetPassword"));
const Dashboard = lazy(() => import("./pages/client/dashboard/Dashboard"));
const Profile = lazy(() => import("./components/client/features/profile/Profile"));
const NotFound = lazy(() => import("./components/client/shared/NotFound/NotFound"));

const Home = lazy(() => import("./pages/client/static/Home"));
const ServicesPage = lazy(() => import("./pages/client/static/ServicesPage"));
const NotFoundPage = lazy(() => import("./pages/client/errors/NotFoundPage"));
const ProfilePage = lazy(() => import("./pages/client/profile/ProfilePage"));
const SettingsPage = lazy(() => import("./pages/client/profile/SettingsPage"));
const SettingsPrivacyPage = lazy(() => import("./pages/client/profile/SettingsPrivacyPage"));

const FindLawyersPage = lazy(() => import("./pages/client/lawyers/FindLawyersPage"));
const LawyerDetailPage = lazy(() => import("./pages/client/lawyers/LawyerDetailPage"));

const BookAppointmentPage = lazy(() => import("./pages/client/appointments/BookAppointmentPage"));
const AppointmentsPage = lazy(() => import("./pages/client/appointments/AppointmentsPage"));
const PaymentPage = lazy(() => import("./pages/employee/payments/PaymentPage"));
const InvoiceBillingSystem = lazy(() => import("./pages/employee/InvoiceBillingSystem"));

const ChatRoomPage = lazy(() => import("./pages/client/communication/ChatRoomPage"));
const MessagesPage = lazy(() => import("./pages/client/communication/MessagesPage"));
const VideoCallPage = lazy(() => import("./pages/client/communication/VideoCallPage"));

const DocumentsPage = lazy(() => import("./pages/client/documents/DocumentsPage"));
const CalendarPage = lazy(() => import("./pages/client/documents/CalendarPage"));

const NotificationsPage = lazy(() => import("./pages/client/notifications/NotificationsPage"));
const MyCasesPage = lazy(() => import("./pages/client/cases/MyCasesPage"));
const CauseListPage = lazy(() => import("./pages/client/cases/CauseListPage"));

const AttorneyDashboard = lazy(() => import("./pages/attorney/dashboard"));
const ClientManagement = lazy(() => import("./pages/attorney/ClientManagement"));
const CaseList = lazy(() => import("./pages/attorney/CaseList"));
const AttorneyCauseList = lazy(() => import("./pages/attorney/causelist"));
const ELibrary = lazy(() => import("./pages/attorney/elibrary"));

// --- ADMIN LAZY IMPORTS ---
const AdminDashboard = lazy(() => import("./pages/admin/dashboard"));
const AdminClientManagement = lazy(() => import("./pages/admin/ClientManagement"));
const AdminInviteEmployee = lazy(() => import("./pages/admin/InviteEmployee"));
const AdminELibrary = lazy(() => import("./pages/admin/elibrary"));
const AdminReports = lazy(() => import("./pages/admin/reports"));
const AdminProfile = lazy(() => import("./pages/admin/profile"));
const AdminSettings = lazy(() => import("./pages/admin/settings"));
const AdminFirmSettings = lazy(() => import("./pages/admin/firm-settings"));
const AdminInvoiceBilling = lazy(() => import("./pages/admin/InvoiceBillingSystem"));
const LawyerDashboard = lazy(() => import("./pages/admin/LMD"));

// Utility to map roles to dashboard paths
const roleToDashboardPath = {
  client: '/dashboard',
  lawyer: '/attorney-dashboard',
  attorney: '/attorney-dashboard',
  firm: '/admin-dashboard',
  admin: '/admin-dashboard',
  employee: '/employee-dashboard',
};

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, currentUser } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    if (!allowedRoles.includes(currentUser?.role)) {
      const redirectPath = roleToDashboardPath[currentUser?.role] || '/home';
      return <Navigate to={redirectPath} replace />;
    }
  }
  return children;
};

const AuthRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/home" replace />;
  return children;
};

function App() {
  const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || 'your-google-client-id-here';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <Toaster position="top-center" reverseOrder={false} />
      <ErrorProvider>
        <ErrorBoundary>
          <AuthProvider>
            <ThemeProvider>
              <UserProfileProvider>
                <Suspense fallback={<LoadingSpinner />}>
                  <Routes>
                    {/* Public/Main */}
                    <Route path="/" element={<RootRedirect />} />
                    <Route path="/home" element={<MainLayout><Home /></MainLayout>} />
                    <Route path="/services" element={<MainLayout><ServicesPage /></MainLayout>} />

                    {/* Find Lawyers */}
                    <Route 
                      path="/find-lawyers" 
                      element={
                        <ProtectedRoute>
                          <MainLayout><FindLawyersPage /></MainLayout>
                        </ProtectedRoute>
                      } 
                    />

                    {/* Auth */}
                    <Route element={<AuthLayout />}>
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/loginPage" element={<LoginPage />} />
                      <Route path="/signup" element={<SignupUserType />} />
                      <Route path="/signup/:accountType" element={<SignupPage />} />
                      <Route path="/auth/signup-type" element={<SignupUserType />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password" element={<ResetPassword />} />
                    </Route>

                    {/* Client Dashboard */}
                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute requiredRole="client">
                          <DashboardLayout><Dashboard /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/appointments"
                      element={
                        <ProtectedRoute requiredRole="client">
                          <DashboardLayout><AppointmentsPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/cases"
                      element={
                        <ProtectedRoute requiredRole="client">
                          <DashboardLayout><MyCasesPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/messages"
                      element={
                        <ProtectedRoute requiredRole="client">
                          <DashboardLayout><MessagesPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/settings"
                      element={
                        <ProtectedRoute requiredRole="client">
                          <DashboardLayout><SettingsPrivacyPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/payments"
                      element={
                        <ProtectedRoute requiredRole="client">
                          <DashboardLayout><PaymentPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/calendar"
                      element={
                        <ProtectedRoute requiredRole="client">
                          <DashboardLayout><CalendarPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/billing"
                      element={
                        <ProtectedRoute requiredRole="client">
                          <DashboardLayout><InvoiceBillingSystem /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><ProfilePage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><SettingsPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/notifications"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><NotificationsPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/causelist"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><CauseListPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/lawyers/:id"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><LawyerDetailPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/book-appointment"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><BookAppointmentPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/book-appointment/:lawyerId"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><BookAppointmentPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/chat/:lawyerId"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><ChatRoomPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/video-call/:lawyerId"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><VideoCallPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/documents"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout><DocumentsPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />

                    {/* Attorney */}
                    <Route
                      path="/attorney-dashboard"
                      element={
                        <ProtectedRoute requiredRole={["lawyer", "attorney"]}>
                          <DashboardLayout><AttorneyDashboard /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/attorney/clients"
                      element={
                        <ProtectedRoute requiredRole={["lawyer", "attorney"]}>
                          <DashboardLayout><ClientManagement /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/attorney/cases"
                      element={
                        <ProtectedRoute requiredRole={["lawyer", "attorney"]}>
                          <DashboardLayout><CaseList /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/attorney/causelist"
                      element={
                        <ProtectedRoute requiredRole={["lawyer", "attorney"]}>
                          <DashboardLayout><AttorneyCauseList /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/attorney/elibrary"
                      element={
                        <ProtectedRoute requiredRole={["lawyer", "attorney"]}>
                          <DashboardLayout><ELibrary /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/attorney/profile"
                      element={
                        <ProtectedRoute requiredRole={["lawyer", "attorney"]}>
                          <DashboardLayout><ProfilePage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/attorney/settings"
                      element={
                        <ProtectedRoute requiredRole={["lawyer", "attorney"]}>
                          <DashboardLayout><SettingsPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/attorney/availability"
                      element={
                        <ProtectedRoute requiredRole={["lawyer", "attorney"]}>
                          <DashboardLayout><SettingsPage /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />

                    {/* ADMIN ROUTES - All paths match AdminNavbar */}
                    <Route
                      path="/admin-dashboard"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm"]}>
                          <DashboardLayout><AdminDashboard /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/client-management"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm"]}>
                          <DashboardLayout><AdminClientManagement /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/invite-employee"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm"]}>
                          <DashboardLayout><AdminInviteEmployee /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/elibrary"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm"]}>
                          <DashboardLayout><AdminELibrary /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/reports"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm"]}>
                          <DashboardLayout><AdminReports /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/profile"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm"]}>
                          <DashboardLayout><AdminProfile /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/settings"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm"]}>
                          <DashboardLayout><AdminSettings /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/firm-settings"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm"]}>
                          <DashboardLayout><AdminFirmSettings /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/invoice-billing"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm"]}>
                          <DashboardLayout><AdminInvoiceBilling /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/lmd"
                      element={
                        <ProtectedRoute requiredRole={["admin", "firm", "lawyer", "attorney"]}>
                          <DashboardLayout><LawyerDashboard /></DashboardLayout>
                        </ProtectedRoute>
                      }
                    />

                    {/* Payment Public Route */}
                    <Route path="/payment/:appointmentId" element={<PaymentPage />} />

                    <Route path="/unauthorized" element={
                      <MainLayout>
                        <div className="error-page"><h1>Unauthorized</h1></div>
                      </MainLayout>
                    } />

                    {/* 404 Route */}
                    <Route path="*" element={<MainLayout><NotFoundPage /></MainLayout>} />
                  </Routes>
                </Suspense>
                <Scrolltop />
                <Backtop />
              </UserProfileProvider>
            </ThemeProvider>
          </AuthProvider>
        </ErrorBoundary>
      </ErrorProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
