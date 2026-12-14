import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ProtectedRoute: React.FC<{ roles?: string[] }> = ({ roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8F6] text-[#17211B]">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-4 border-[#2E7D5B] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-gray-600">Verifying BioRiver session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="p-8 max-w-xl mx-auto">
        <div className="bg-white border border-red-200 rounded-xl p-6 text-center">
          <h2 className="text-lg font-bold text-red-700">Access Restricted</h2>
          <p className="text-sm text-gray-600 mt-2">
            Your role (<code>{user.role}</code>) does not have permission to access this module.
          </p>
        </div>
      </div>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;

