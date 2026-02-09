// Role-based permissions configuration
export const PERMISSIONS = {
  // Module access permissions
  MODULES: {
    DASHBOARD: 'dashboard',
    INVENTORY: 'inventory',
    CRM: 'crm'
  },

  // Department-based module mapping
  DEPARTMENT_MODULES: {
    'Inventory': ['inventory'],
    'CRM': ['crm'],
    'Admin': ['dashboard', 'inventory', 'crm']
  },

  // Module dashboard access permissions
  MODULE_DASHBOARD_ACCESS: {
    'inventory': ['admin', 'manager'],
    'crm': ['admin', 'manager']
  },

  // Role-based permissions
  ROLE_PERMISSIONS: {
    'admin': {
      canAccessAllModules: true,
      canManageUsers: true,
      canViewReports: true,
      canExportData: true,
      canSendEmails: true
    },
    'manager': {
      canAccessAllModules: false,
      canManageUsers: false,
      canViewReports: true,
      canExportData: true,
      canSendEmails: true,
      allowedModules: [] // Will be set based on department
    },
    'employee': {
      canAccessAllModules: false,
      canManageUsers: false,
      canViewReports: true,
      canExportData: true,
      canSendEmails: true,
      allowedModules: [] // Will be set based on department
    }
  }
};

// Helper function to get user's allowed modules
export const getUserAllowedModules = (user) => {
  if (!user) return [];

  if (user.role === 'admin') {
    return ['dashboard', 'inventory', 'crm'];
  }

  const departmentModules = PERMISSIONS.DEPARTMENT_MODULES[user.department] || [];
  return departmentModules;
};

// Helper function to check if user can access a module
export const canAccessModule = (user, module) => {
  if (!user) return false;

  if (user.role === 'admin') return true;

  if (module === 'dashboard') return false;

  const allowedModules = getUserAllowedModules(user);
  return allowedModules.includes(module);
};

// Helper function to check if user can access a specific dashboard route
export const canAccessDashboardRoute = (user, module) => {
  if (!user) return false;

  if (user.role === 'admin') return true;

  if (user.role !== 'manager') return false;

  const departmentMap = {
    'inventory': 'Inventory',
    'crm': 'CRM'
  };

  const requiredDepartment = departmentMap[module];
  return user.department === requiredDepartment;
};

// Helper function to check if user can perform an action
export const canPerformAction = (user, action) => {
  if (!user) return false;

  const rolePermissions = PERMISSIONS.ROLE_PERMISSIONS[user.role];
  if (!rolePermissions) return false;

  return rolePermissions[action] || false;
};

// Check if attendance should be shown in a specific module context
// (Keeping function for backward compatibility but effectively disabling it)
export const canShowAttendanceInModule = (user, module) => {
  return false;
};

// Module display names
export const MODULE_NAMES = {
  dashboard: 'Dashboard',
  inventory: 'Inventory',
  crm: 'Customer Relations'
};
