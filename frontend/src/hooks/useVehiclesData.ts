import { useState, useEffect, useCallback } from 'react';
import { vehiclesAPI, maintenanceAPI } from '../services/api';
import { Vehicle } from '../components/VehicleModal'; // Assuming Vehicle type is exported from VehicleModal

interface MaintenanceRecord {
  _id: string;
  type: string;
  status: string;
  scheduledDate: string;
  // Add other properties as needed
}

interface VehicleWithMaintenance {
  vehicle: Vehicle;
  maintenanceRecords: MaintenanceRecord[];
}

interface UseVehiclesData {
  vehicles: Vehicle[];
  maintenanceVehicles: VehicleWithMaintenance[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  statusFilter: 'all' | 'active' | 'maintenance' | 'inactive';
  view: 'all' | 'maintenance';
  setSearchTerm: (term: string) => void;
  setStatusFilter: (filter: 'all' | 'active' | 'maintenance' | 'inactive') => void;
  setView: (view: 'all' | 'maintenance') => void;
  fetchVehicles: () => Promise<void>; // Expose fetch function for re-fetching
}

export const useVehiclesData = (): UseVehiclesData => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [maintenanceVehicles, setMaintenanceVehicles] = useState<VehicleWithMaintenance[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'maintenance' | 'inactive'>('all');
  const [view, setView] = useState<'all' | 'maintenance'>('all');

  const fetchAllVehicles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await vehiclesAPI.getAll({
        search: searchTerm,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        limit: 20
      });
      setVehicles(response.data?.vehicles || []);
    } catch (err: any) {
      console.error('Error fetching vehicles:', err);
      setError('Unable to load vehicles. Please check your connection and try again.');
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter]);

  const fetchMaintenanceVehicles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await vehiclesAPI.getAll({
        status: 'maintenance',
        limit: 20
      });
      const vehiclesUnderMaintenance: Vehicle[] = response.data?.vehicles || [];

      const maintenanceDataPromises = vehiclesUnderMaintenance.map(async (vehicle) => {
        const maintenanceResponse = await maintenanceAPI.getVehicleHistory(vehicle._id!);
        return {
          vehicle,
          maintenanceRecords: maintenanceResponse.data?.maintenanceHistory || []
        };
      });

      const maintenanceVehiclesWithRecords = await Promise.all(maintenanceDataPromises);
      setMaintenanceVehicles(maintenanceVehiclesWithRecords);
    } catch (err: any) {
      console.error('Error fetching maintenance vehicles:', err);
      setError('Unable to load maintenance vehicles. Please check your connection and try again.');
      setMaintenanceVehicles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (view === 'all') {
      fetchAllVehicles();
    } else if (view === 'maintenance') {
      fetchMaintenanceVehicles();
    }
  }, [view, fetchAllVehicles, fetchMaintenanceVehicles]);

  return {
    vehicles,
    maintenanceVehicles,
    loading,
    error,
    searchTerm,
    statusFilter,
    view,
    setSearchTerm,
    setStatusFilter,
    setView,
    fetchVehicles: fetchAllVehicles, // Expose the fetch function for re-fetching
  };
};
