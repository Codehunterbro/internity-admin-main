
import React from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCourses from "./pages/admin/AdminCourses";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminStudentProfile from "./pages/admin/AdminStudentProfile";
import AdminEarnings from "./pages/admin/AdminEarnings";
import AdminProjectSubmissions from "./pages/admin/AdminProjectSubmissions";
import NotFound from "./pages/NotFound";
import NewCourse from "./pages/admin/NewCourse";
import AdminModules from "./pages/admin/AdminModules";

// Auth pages
import Login from "./pages/auth/Login";

// Index page for redirection
import Index from "./pages/Index";

const queryClient = new QueryClient();

const App = () => (
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              {/* Auth routes */}
              <Route path="/login" element={<Login />} />
              
              {/* Admin routes - protected and require admin role */}
              <Route path="/admin" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/dashboard" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/courses" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminCourses />
                </ProtectedRoute>
              } />
              <Route path="/admin/courses/new" element={
                <ProtectedRoute requireAdmin={true}>
                  <NewCourse />
                </ProtectedRoute>
              } />
              <Route path="/admin/courses/:courseId/modules" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminModules />
                </ProtectedRoute>
              } />
              <Route path="/admin/students" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminStudents />
                </ProtectedRoute>
              } />
              <Route path="/admin/students/:studentId" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminStudentProfile />
                </ProtectedRoute>
              } />
              <Route path="/admin/project-submissions" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminProjectSubmissions />
                </ProtectedRoute>
              } />
              <Route path="/admin/earnings" element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminEarnings />
                </ProtectedRoute>
              } />
              
              {/* Landing page redirect */}
              <Route path="/" element={<Index />} />
              
              {/* Catch-all route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </React.StrictMode>
);

export default App;
