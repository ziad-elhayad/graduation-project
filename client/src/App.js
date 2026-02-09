import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import ProtectedModuleRoute from './components/ProtectedModuleRoute';
import ProtectedDashboardRoute from './components/ProtectedDashboardRoute';
import { canShowAttendanceInModule } from './config/permissions';
import Layout from './components/Layout';
import Login from './pages/Login';

import CRMDashboard from './pages/CRM/Dashboard';
import CRMCustomers from './pages/CRM/Customers';
import CRMComplaints from './pages/CRM/Complaints';
import InventoryDashboard from './pages/Inventory/Dashboard';
import InventoryProducts from './pages/Inventory/Products';
import RawMaterials from './pages/Inventory/RawMaterials';
import FinishedProducts from './pages/Inventory/FinishedProducts';


// Conditional Attendance Route Component
const ConditionalAttendanceRoute = ({ module, children }) => {
  const { user } = useAuth();

  // If user can't show attendance in this module, redirect to their appropriate dashboard
  if (!canShowAttendanceInModule(user, module)) {
    if (user?.role === 'admin') {
      return <Navigate to="/app/inventory/dashboard" replace />;
    }

    // Managers get redirected to their module dashboard
    if (user?.role === 'manager') {
      const managerDepartmentMap = {
        'CRM': '/app/crm/dashboard',
        'Inventory': '/app/inventory/dashboard'
      };
      const redirectPath = managerDepartmentMap[user?.department] || '/login';
      return <Navigate to={redirectPath} replace />;
    }

    // Employees get redirected to their module pages, not dashboards
    const employeeDepartmentMap = {
      'CRM': '/app/crm/customers',
      'Inventory': '/app/inventory/products'
    };
    const redirectPath = employeeDepartmentMap[user?.department] || '/login';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

// Redirect non-admin users to their department homepage
const DashboardRedirect = () => {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return <Navigate to="/app/inventory/dashboard" replace />;
  }

  // Managers get dashboard access, employees get module pages
  if (user?.role === 'manager') {
    const managerDepartmentMap = {
      'CRM': '/app/crm/dashboard',
      'Inventory': '/app/inventory/dashboard'
    };
    const redirectPath = managerDepartmentMap[user?.department] || '/app/login';
    return <Navigate to={redirectPath} replace />;
  }

  // Employees get redirected to their module pages, not dashboards
  const employeeDepartmentMap = {
    'CRM': '/app/crm/customers',
    'Inventory': '/app/inventory/products'
  };
  const redirectPath = employeeDepartmentMap[user?.department] || '/login';
  return <Navigate to={redirectPath} replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="App">
            <Toaster position="top-right" />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/app" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<DashboardRedirect />} />



                {/* HR Routes - Only for HR department and admins */}


                {/* Manufacturing Routes - Only for Manufacturing department and admins */}


                {/* SCM Routes - Only for Purchasing department and admins */}


                {/* CRM Routes - Only for Sales department and admins */}
                <Route path="crm/dashboard" element={
                  <ProtectedDashboardRoute module="crm">
                    <CRMDashboard />
                  </ProtectedDashboardRoute>
                } />
                <Route path="crm/customers" element={
                  <ProtectedModuleRoute module="crm">
                    <CRMCustomers />
                  </ProtectedModuleRoute>
                } />
                <Route path="crm/complaints" element={
                  <ProtectedModuleRoute module="crm">
                    <CRMComplaints />
                  </ProtectedModuleRoute>
                } />


                {/* Sales Routes - Only for Sales department and admins */}


                {/* Inventory Routes - Only for Inventory/Manufacturing departments and admins */}
                <Route path="inventory/dashboard" element={
                  <ProtectedDashboardRoute module="inventory">
                    <InventoryDashboard />
                  </ProtectedDashboardRoute>
                } />
                <Route path="inventory/products" element={
                  <ProtectedModuleRoute module="inventory">
                    <InventoryProducts />
                  </ProtectedModuleRoute>
                } />
                <Route path="inventory/raw-materials" element={
                  <ProtectedModuleRoute module="inventory">
                    <RawMaterials />
                  </ProtectedModuleRoute>
                } />
                <Route path="inventory/finished-products" element={
                  <ProtectedModuleRoute module="inventory">
                    <FinishedProducts />
                  </ProtectedModuleRoute>
                } />


                {/* Purchasing Routes - Only for Purchasing department and admins */}

              </Route>
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
