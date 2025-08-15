import React from 'react';
import { Vehicle } from '../VehicleModal'; // Assuming Vehicle type is exported from VehicleModal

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

interface MaintenanceVehicleListTableProps {
  maintenanceVehicles: VehicleWithMaintenance[];
}

const MaintenanceVehicleListTable: React.FC<MaintenanceVehicleListTableProps> = ({
  maintenanceVehicles,
}) => {
  return (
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
              <td className="px-4 py-2 border-b">{vehicle._id}</td>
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
  );
};

export default MaintenanceVehicleListTable;
