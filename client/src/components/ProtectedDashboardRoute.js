import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { canAccessDashboardRoute } from '../config/permissions';

const ProtectedDashboardRoute = ({ children, module, fallbackPath = '/login' }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!canAccessDashboardRoute(user, module)) {
    if (user.role === 'admin') {
      return <Navigate to="/app/inventory/dashboard" replace />;
    }

    const departmentMap = {
      'Inventory': '/app/inventory/products',
      'CRM': '/app/crm/customers'
    };

    const redirectPath = departmentMap[user?.department] || fallbackPath;
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default ProtectedDashboardRoute;
