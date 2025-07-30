import React, { useState, useEffect } from 'react';
import { Car, Plus, Search, Filter, CheckCircle } from 'lucide-react';
import { vehiclesAPI, maintenanceAPI } from '../../services/api';
import VehicleModal from '../../components/VehicleModal';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [maintenanceVehicles, setMaintenanceVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [view, setView] = useState('all'); // 'all' or 'maintenance'

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await vehiclesAPI.getAll({
        search: searchTerm,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        limit: 20
      });
      setVehicles(response.data?.vehicles || []);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      setError('Unable to load vehicles. Please check your connection and try again.');
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMaintenanceVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      // Fetch vehicles with status 'maintenance'
      const response = await vehiclesAPI.getAll({
        status: 'maintenance',
        limit: 20
      });
      const vehiclesUnderMaintenance = response.data?.vehicles || [];

      // For each vehicle, fetch maintenance history or current maintenance
      const maintenanceDataPromises = vehiclesUnderMaintenance.map(async (vehicle) => {
        const maintenanceResponse = await maintenanceAPI.getVehicleHistory(vehicle._id);
        return {
          vehicle,
          maintenanceRecords: maintenanceResponse.data?.maintenanceHistory || []
        };
      });

      const maintenanceVehiclesWithRecords = await Promise.all(maintenanceDataPromises);
      setMaintenanceVehicles(maintenanceVehiclesWithRecords);
    } catch (err) {
      console.error('Error fetching maintenance vehicles:', err);
      setError('Unable to load maintenance vehicles. Please check your connection and try again.');
      setMaintenanceVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'all') {
      fetchVehicles();
    } else if (view === 'maintenance') {
      fetchMaintenanceVehicles();
    }
  }, [view, searchTerm, statusFilter]);

  const handleAddVehicle = () => {
    setSelectedVehicle(null);
    setShowModal(true);
  };

  const handleEditVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setShowModal(true);
  };

  const handleSaveVehicle = async (vehicleData) => {
    try {
      if (selectedVehicle) {
        // Update existing vehicle
        await vehiclesAPI.update(selectedVehicle._id, vehicleData);
        setSuccessMessage('Vehicle updated successfully!');
      } else {
        // Create new vehicle
        await vehiclesAPI.create(vehicleData);
        setSuccessMessage('Vehicle added successfully!');
      }

      // Refresh the vehicles list
      if (view === 'all') {
        await fetchVehicles();
      } else if (view === 'maintenance') {
        await fetchMaintenanceVehicles();
      }
      setShowModal(false);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error saving vehicle:', error);
      throw error; // Re-throw to be handled by the modal
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedVehicle(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAvailabilityColor = (availability) => {
    switch (availability) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'in-use': return 'bg-green-100 text-green-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = vehicle.plateNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vehicle.make?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vehicle.model?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vehicles</h1>
          <p className="mt-2 text-gray-600">
            Manage your fleet vehicles and track their status
          </p>
        </div>
        <button
          onClick={handleAddVehicle}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Vehicle</span>
        </button>
      </div>

      {/* View Tabs */}
      <div className="flex space-x-4 mb-4">
        <button
          onClick={() => setView('all')}
          className={`px-4 py-2 rounded-md ${view === 'all' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'}`}
        >
          All Vehicles
        </button>
        <button
          onClick={() => setView('maintenance')}
          className={`px-4 py-2 rounded-md ${view === 'maintenance' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'}`}
        >
          Maintenance Vehicles
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <div className="flex">
            <CheckCircle className="h-5 w-5 text-green-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">Success</h3>
              <p className="text-sm text-green-700 mt-1">{successMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <Car className="h-5 w-5 text-yellow-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Connection Issue</h3>
              <p className="text-sm text-yellow-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      {view === 'all' && (
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search vehicles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="maintenance">Maintenance</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      )}

      {/* Vehicles Table */}
      {view === 'all' && (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead>
              <tr>
                <th className="px-4 py-2 border-b">ID</th>
                <th className="px-4 py-2 border-b">Plate Number</th>
                <th className="px-4 py-2 border-b">Make</th>
                <th className="px-4 py-2 border-b">Model</th>
                <th className="px-4 py-2 border-b">Year</th>
                <th className="px-4 py-2 border-b">Status</th>
                <th className="px-4 py-2 border-b">Availability</th>
                <th className="px-4 py-2 border-b">Assigned Driver</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.map((vehicle) => (
                <tr key={vehicle._id || vehicle.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleEditVehicle(vehicle)}>
                  <td className="px-4 py-2 border-b">{vehicle._id}</td>
                  <td className="px-4 py-2 border-b">{vehicle.plateNumber}</td>
                  <td className="px-4 py-2 border-b">{vehicle.make}</td>
                  <td className="px-4 py-2 border-b">{vehicle.model}</td>
                  <td className="px-4 py-2 border-b">{vehicle.year}</td>
                  <td className={`px-4 py-2 border-b ${getStatusColor(vehicle.status)}`}>{vehicle.status}</td>
                  <td className={`px-4 py-2 border-b ${getAvailabilityColor(vehicle.availability)}`}>{vehicle.availability}</td>
                  <td className="px-4 py-2 border-b">{vehicle.assignedDriver ? `${vehicle.assignedDriver.firstName} ${vehicle.assignedDriver.lastName}` : 'Unassigned'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Maintenance Vehicles Table */}
      {view === 'maintenance' && (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead>
              <tr>
                <th className="px-4 py-2 border-b">Vehicle ID</th>
                <th className="px-4 py-2 border-b">Plate Number</th>
                <th className="px-4 py-2 border-b">Make</th>
                <th className="px-4 py-2 border-b">Model</th>
                <th className="px-4 py-2 border-b">Maintenance Type</th>
                <th className="px-4 py-2 border-b">Status</th>
                <th className="px-4 py-2 border-b">Scheduled Date</th>
              </tr>
            </thead>
            <tbody>
              {maintenanceVehicles.map(({ vehicle, maintenanceRecords }) => (
                <tr key={vehicle._id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border-b">{vehicle.plateNumber}</td>
                  <td className="px-4 py-2 border-b">{vehicle.plateNumber}</td>
                  <td className="px-4 py-2 border-b">{vehicle.make}</td>
                  <td className="px-4 py-2 border-b">{vehicle.model}</td>
                  <td className="px-4 py-2 border-b">{maintenanceRecords[0]?.type || 'N/A'}</td>
                  <td className="px-4 py-2 border-b">{maintenanceRecords[0]?.status || 'N/A'}</td>
                  <td className="px-4 py-2 border-b">{maintenanceRecords[0]?.scheduledDate ? new Date(maintenanceRecords[0].scheduledDate).toLocaleDateString() : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Vehicle Modal */}
      <VehicleModal
        isOpen={showModal}
        onClose={handleCloseModal}
        onSave={handleSaveVehicle}
        vehicle={selectedVehicle}
      />
    </div>
  );
};

export default Vehicles;
