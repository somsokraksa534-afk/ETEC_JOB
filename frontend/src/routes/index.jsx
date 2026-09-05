import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ================================================================
// ============ LAYOUTS ============
// ================================================================
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";

// ================================================================
// ============ PUBLIC PAGES ============
// ================================================================
import Home from "../pages/Home";
import Jobs from "../pages/Jobs";
import JobDetails from "../pages/JobDetails";
import Companies from "../pages/Companies";
import CompanyDetails from "../pages/CompanyDetails";
import About from "../pages/About";
import Contact from "../pages/Contact";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";

// ================================================================
// ============ SEEKER PAGES ============
// ================================================================
import SeekerDashboard from "../pages/seeker/Dashboard";
import SeekerProfile from "../pages/seeker/Profile";
import SeekerResume from "../pages/seeker/Resume";
import SeekerApplications from "../pages/seeker/Applications";
import SeekerSavedJobs from "../pages/seeker/SavedJobs";
import SeekerMessages from "../pages/seeker/Messages";
import SeekerSettings from "../pages/seeker/Settings";

// ================================================================
// ============ EMPLOYER PAGES ============
// ================================================================
import EmployerDashboard from "../pages/employer/Dashboard";
import EmployerCompanyProfile from "../pages/employer/CompanyProfile";
import EmployerPostJob from "../pages/employer/PostJob";
import EmployerMyJobs from "../pages/employer/MyJobs";
import EmployerApplications from "../pages/employer/Applications";
import EmployerMessages from "../pages/employer/Messages";
import EmployerReviews from "../pages/employer/Reviews";
import EmployerSettings from "../pages/employer/Settings";

// ================================================================
// ============ ADMIN PAGES ============
// ================================================================
import AdminDashboard from "../pages/admin/Dashboard";
import AdminJobs from "../pages/admin/Jobs";
import AdminUsers from "../pages/admin/Users";
import AdminCompanies from "../pages/admin/Companies";
import AdminReports from "../pages/admin/Reports";
import AdminSettings from "../pages/admin/Settings";

// ================================================================
// ============ PROTECTED ROUTE COMPONENT ============
// ================================================================
const ProtectedRoute = ({ children, roles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role if roles are specified
  if (roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// ================================================================
// ============ ROLE-BASED REDIRECT ============
// ================================================================
const RoleRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case "admin":
      return <Navigate to="/admin" replace />;
    case "employer":
      return <Navigate to="/employer" replace />;
    case "seeker":
      return <Navigate to="/seeker" replace />;
    default:
      return <Navigate to="/" replace />;
  }
};

// ================================================================
// ============ MAIN ROUTES COMPONENT ============
// ================================================================
const AppRoutes = () => {
  return (
    <Routes>
      {/* ============================================================
          PUBLIC ROUTES
          ============================================================ */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobDetails />} />
        <Route path="companies" element={<Companies />} />
        <Route path="companies/:id" element={<CompanyDetails />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
      </Route>

      {/* ============================================================
          AUTH ROUTES
          ============================================================ */}
      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        <Route
          path="verify-email/:id/:hash"
          element={<div className="text-center p-8">Email Verification Processed</div>}
        />
      </Route>

      {/* ============================================================
          SEEKER ROUTES (Role: seeker)
          ============================================================ */}
      <Route
        path="/seeker"
        element={
          <ProtectedRoute roles={["seeker"]}>
            <DashboardLayout role="seeker" />
          </ProtectedRoute>
        }
      >
        <Route index element={<SeekerDashboard />} />
        <Route path="profile" element={<SeekerProfile />} />
        <Route path="resume" element={<SeekerResume />} />
        <Route path="applications" element={<SeekerApplications />} />
        <Route path="saved-jobs" element={<SeekerSavedJobs />} />
        <Route path="messages" element={<SeekerMessages />} />
        <Route path="settings" element={<SeekerSettings />} />
      </Route>

      {/* ============================================================
          EMPLOYER ROUTES (Role: employer)
          ============================================================ */}
      <Route
        path="/employer"
        element={
          <ProtectedRoute roles={["employer"]}>
            <DashboardLayout role="employer" />
          </ProtectedRoute>
        }
      >
        <Route index element={<EmployerDashboard />} />
        <Route path="company" element={<EmployerCompanyProfile />} />
        <Route path="post-job" element={<EmployerPostJob />} />
        <Route path="jobs" element={<EmployerMyJobs />} />
        <Route path="jobs/:id/edit" element={<EmployerPostJob />} />
        <Route path="applications" element={<EmployerApplications />} />
        <Route path="messages" element={<EmployerMessages />} />
        <Route path="reviews" element={<EmployerReviews />} />
        <Route path="settings" element={<EmployerSettings />} />
      </Route>

      {/* ============================================================
          ADMIN ROUTES (Role: admin)
          ============================================================ */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["admin"]}>
            <DashboardLayout role="admin" />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="companies" element={<AdminCompanies />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* ============================================================
          REDIRECTS
          ============================================================ */}
      <Route path="/dashboard" element={<RoleRedirect />} />

      {/* ============================================================
          404 NOT FOUND
          ============================================================ */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
