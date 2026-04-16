import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { InterviewCopilotProvider } from "@/contexts/InterviewCopilotContext";
import AppLayout from "@/components/AppLayout";

// Pages
import Index from "@/pages/Index";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import InterviewCopilot from "@/pages/InterviewCopilot";
import Explore from "@/pages/Explore";
import WhatNext from "@/pages/WhatNext";
import PmfAudit from "@/pages/PmfAudit";
import History from "@/pages/History";
import Connections from "@/pages/Connections";
import SharedSession from "@/pages/SharedSession";
import VoiceCampaigns from "@/pages/VoiceCampaigns";
import CallAnalytics from "@/pages/CallAnalytics";

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  return children;
}

function SimpleProtectedRoute({ PageComponent }) {
  return (
    <ProtectedRoute>
      <AppLayout />
    </ProtectedRoute>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Index />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/shared/:shareId" element={<SharedSession />} />

      {/* Dashboard */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
      </Route>

      {/* Interview Copilot (needs its own context) */}
      <Route
        path="/interview-copilot"
        element={
          <ProtectedRoute>
            <InterviewCopilotProvider>
              <AppLayout />
            </InterviewCopilotProvider>
          </ProtectedRoute>
        }
      >
        <Route index element={<InterviewCopilot />} />
      </Route>

      {/* Simple protected routes */}
      <Route
        path="/explore"
        element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
      >
        <Route index element={<Explore />} />
      </Route>
      <Route
        path="/what-next"
        element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
      >
        <Route index element={<WhatNext />} />
      </Route>
      <Route
        path="/pmf-audit"
        element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
      >
        <Route index element={<PmfAudit />} />
      </Route>
      <Route
        path="/history"
        element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
      >
        <Route index element={<History />} />
      </Route>
      <Route
        path="/connections"
        element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
      >
        <Route index element={<Connections />} />
      </Route>

      {/* Voice OS */}
      <Route
        path="/voice-campaigns"
        element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
      >
        <Route index element={<VoiceCampaigns />} />
      </Route>
      <Route
        path="/call-analytics"
        element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
      >
        <Route index element={<CallAnalytics />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
