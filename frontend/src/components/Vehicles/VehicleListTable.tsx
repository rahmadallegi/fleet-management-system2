import React from 'react';
import { Vehicle } from '../VehicleModal'; // Assuming Vehicle type is exported from VehicleModal

interface VehicleListTableProps {
  vehicles: Vehicle[];
  handleEditVehicle: (vehicle: Vehicle) => void;
  getStatusColor: (status: 'active' | 'maintenance' | 'inactive') => string;
  getAvailabilityColor: (availability: 'available' | 'in-use' | 'maintenance') => string;
}

const VehicleListTable: React.FC<VehicleListTableProps> = ({
  vehicles,
  handleEditVehicle,
  getStatusColor,
  getAvailabilityColor,
}) => {
  return (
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
          {vehicles.map((vehicle) => (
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
  );
};

export default VehicleListTable;
