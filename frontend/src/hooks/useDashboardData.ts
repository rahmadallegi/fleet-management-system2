
import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';

interface VehicleOverview {
  totalVehicles: number;
  activeVehicles: number;
}

interface DriverOverview {
  totalDrivers: number;
  activeDrivers: number;
}

interface TripOverview {
  activeTrips: number;
  completedTrips: number;
}

interface MaintenanceOverview {
  overdueRecords: number;
}

interface AlertOverview {
  activeAlerts: number;
}

interface DashboardOverview {
  vehicles: VehicleOverview;
  drivers: DriverOverview;
  trips: TripOverview;
  maintenance: MaintenanceOverview;
  alerts: AlertOverview;
}

interface ActiveTrip {
  tripNumber?: string;
  purpose?: string;
}

interface DashboardActivity {
  activeTrips: ActiveTrip[];
}

export const useDashboardData = () => {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [activity, setActivity] = useState<DashboardActivity | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchDashboardData = async () => {
    try {
      setError(null);
      const [overviewResponse, activityResponse] = await Promise.all([
        dashboardAPI.getOverview().catch(() => null),
        dashboardAPI.getActivity().catch(() => null)
      ]);
      
      setOverview(overviewResponse?.data?.overview || null);
      setActivity(activityResponse?.data || null);
    } catch (err: any) {
      console.error('Dashboard error:', err);
      setError('Unable to load dashboard data. Please check your connection and try again.');
      setOverview(null);
      setActivity(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return { overview, activity, loading, error, refreshing, handleRefresh };
};
