import React, { useState } from 'react';
import { Car, Plus, Search, Filter, CheckCircle } from 'lucide-react';
import VehicleModal, { Vehicle, VehicleFormData } from '../../components/VehicleModal';
import { useVehiclesData } from '../../hooks/useVehiclesData'; // Import the custom hook
import VehicleListTable from '../../components/Vehicles/VehicleListTable'; // Import VehicleListTable
import MaintenanceVehicleListTable from '../../components/Vehicles/MaintenanceVehicleListTable'; // Import MaintenanceVehicleListTable
import { vehiclesAPI } from '../../services/api'; // Keep vehiclesAPI for save operations

const Vehicles: React.FC = () => {
  const {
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
    fetchVehicles, // Expose fetch function for re-fetching after save
  } = useVehiclesData(); // Use the custom hook

  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>('');

  const handleAddVehicle = () => {
    setSelectedVehicle(null);
    setShowModal(true);
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setShowModal(true);
  };

  const handleSaveVehicle = async (vehicleData: VehicleFormData) => {
    try {
      if (selectedVehicle) {
        await vehiclesAPI.update(selectedVehicle._id!, vehicleData);
        setSuccessMessage('Vehicle updated successfully!');
      } else {
        await vehiclesAPI.create(vehicleData);
        setSuccessMessage('Vehicle added successfully!');
      }

      // Re-fetch data based on current view
      await fetchVehicles(); // This will re-fetch both all and maintenance vehicles based on the view state in the hook
      setShowModal(false);

      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error: any) {
      console.error('Error saving vehicle:', error);
      throw error;
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedVehicle(null);
  };

  // These color functions can stay here or be moved to a utility file if used elsewhere
  const getStatusColor = (status: 'active' | 'maintenance' | 'inactive') => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAvailabilityColor = (availability: 'available' | 'in-use' | 'maintenance') => {
    switch (availability) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'in-use': return 'bg-green-100 text-green-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // The filtering logic is now handled inside the useVehiclesData hook based on searchTerm and statusFilter
  // filteredVehicles is now directly available from the hook as 'vehicles'

  return (
    <div className="space-y-6">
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

      {view === 'all' && (
        <>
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
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'maintenance' | 'inactive')}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="maintenance">Maintenance</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          {loading ? (
            <div>Loading vehicles...</div>
          ) : (
            <VehicleListTable
              vehicles={vehicles}
              handleEditVehicle={handleEditVehicle}
              getStatusColor={getStatusColor}
              getAvailabilityColor={getAvailabilityColor}
            />
          )}
        </>
      )}

      {view === 'maintenance' && (
        <>
          {loading ? (
            <div>Loading maintenance vehicles...</div>
          ) : (
            <MaintenanceVehicleListTable
              maintenanceVehicles={maintenanceVehicles}
            />
          )}
        </>
      )}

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
