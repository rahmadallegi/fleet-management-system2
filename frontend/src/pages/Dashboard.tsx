
import React, { useState } from 'react'; // Import useState
import { Car, Users, Route, AlertTriangle, RefreshCw, Upload } from 'lucide-react'; // Import Upload icon
import { useDashboardData } from '../hooks/useDashboardData';
import StatCard from '../components/dashboard/StatCard';
import StatCardSkeleton from '../components/dashboard/StatCardSkeleton';
import ActiveTrips from '../components/dashboard/ActiveTrips';
import SystemStatus from '../components/dashboard/SystemStatus';
import ImportVehiclesModal from '../components/ImportVehiclesModal'; // Import the new modal

const Dashboard: React.FC = () => {
  const { overview, activity, loading, error, refreshing, handleRefresh } = useDashboardData();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false); // State for modal visibility

  const stats = overview ? [
    {
      name: 'Total Vehicles',
      value: overview.vehicles?.totalVehicles || 0,
      change: `${overview.vehicles?.activeVehicles || 0} active`,
      changeType: 'positive' as const,
      icon: Car,
    },
    {
      name: 'Active Drivers',
      value: overview.drivers?.activeDrivers || 0,
      change: `${overview.drivers?.totalDrivers || 0} total`,
      changeType: 'positive' as const,
      icon: Users,
    },
    {
      name: 'Active Trips',
      value: overview.trips?.activeTrips || 0,
      change: `${overview.trips?.completedTrips || 0} completed`,
      changeType: 'neutral' as const,
      icon: Route,
    },
    {
      name: 'Maintenance Due',
      value: overview.maintenance?.overdueRecords || 0,
      change: 'Requires attention',
      changeType: overview.maintenance?.overdueRecords > 0 ? ('negative' as const) : ('positive' as const),
      icon: AlertTriangle,
    },
  ] : [];

  const handleImportSuccess = () => {
    handleRefresh(); // Refresh dashboard data after successful import
    setIsImportModalOpen(false); // Close the modal
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Welcome back! Here's what's happening with your fleet today.
          </p>
        </div>
        <div className="flex space-x-2"> {/* Group buttons */}
          <button
            onClick={() => setIsImportModalOpen(true)} // Open import modal
            className="flex items-center space-x-2 px-4 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            <Upload className="h-4 w-4" />
            <span>Import Vehicles</span>
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing || loading}
            className="flex items-center space-x-2 px-4 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-yellow-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Connection Issue
              </h3>
              <p className="text-sm text-yellow-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          [1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)
        ) : (
          stats.map((stat) => <StatCard key={stat.name} {...stat} />)
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActiveTrips loading={loading} activeTrips={activity?.activeTrips} />
        <SystemStatus 
          loading={loading} 
          maintenanceOverdue={overview?.maintenance?.overdueRecords || 0} 
          activeAlerts={overview?.alerts?.activeAlerts || 0} 
        />
      </div>

      <ImportVehiclesModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={handleImportSuccess}
      />
    </div>
  );
};

export default Dashboard;
