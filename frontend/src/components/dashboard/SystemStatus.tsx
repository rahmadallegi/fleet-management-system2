
import React from 'react';

interface SystemStatusProps {
  loading: boolean;
  maintenanceOverdue: number;
  activeAlerts: number;
}

const SystemStatus: React.FC<SystemStatusProps> = ({ loading, maintenanceOverdue, activeAlerts }) => {
  if (loading) {
    return (
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">System Status</h3>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-start space-x-3">
              <div className="w-2 h-2 rounded-full mt-2 bg-gray-200 animate-pulse" />
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded animate-pulse mb-1"></div>
                <div className="h-3 bg-gray-200 rounded animate-pulse w-20"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">System Status</h3>
      <div className="space-y-4">
        <div className="flex items-start space-x-3">
          <div className="w-2 h-2 rounded-full mt-2 bg-green-500" />
          <div className="flex-1">
            <p className="text-sm text-gray-900">Backend API Connected</p>
            <p className="text-xs text-gray-500">All systems operational</p>
          </div>
        </div>

        {maintenanceOverdue > 0 && (
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 rounded-full mt-2 bg-yellow-500" />
            <div className="flex-1">
              <p className="text-sm text-gray-900">
                {maintenanceOverdue} maintenance items overdue
              </p>
              <p className="text-xs text-gray-500">Requires attention</p>
            </div>
          </div>
        )}

        {activeAlerts > 0 && (
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 rounded-full mt-2 bg-red-500" />
            <div className="flex-1">
              <p className="text-sm text-gray-900">
                {activeAlerts} active alerts
              </p>
              <p className="text-xs text-gray-500">Need immediate attention</p>
            </div>
          </div>
        )}

        <div className="flex items-start space-x-3">
          <div className="w-2 h-2 rounded-full mt-2 bg-blue-500" />
          <div className="flex-1">
            <p className="text-sm text-gray-900">Fleet Management System Active</p>
            <p className="text-xs text-gray-500">Ready for operations</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemStatus;
