// Professional Data Export Utilities

import { Vehicle } from '../components/VehicleModal';
import { Driver } from '../components/DriverModal';
import { Trip } from '../components/TripModal';
import { FuelLog } from '../components/FuelModal';
import { Maintenance } from '../components/MaintenanceModal';

export const exportToCSV = (data: any[], filename = 'export.csv', columns: string[] | null = null) => {
  if (!data || data.length === 0) {
    throw new Error('No data to export');
  }

  const headers = columns || Object.keys(data[0]);
  
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = (row as any)[header];
        const cellValue = typeof value === 'object' && value !== null 
          ? JSON.stringify(value).replace(/"/g, '""')
          : String(value || '').replace(/"/g, '""');
        return /[,""]/.test(cellValue) ? `"${cellValue}"` : cellValue;
      }).join(',')
    )
  ].join('\n');

  downloadFile(csvContent, filename, 'text/csv');
};

export const exportToJSON = (data: any, filename = 'export.json') => {
  if (!data) {
    throw new Error('No data to export');
  }

  const jsonContent = JSON.stringify(data, null, 2);
  downloadFile(jsonContent, filename, 'application/json');
};

export const exportToExcel = (data: any, filename = 'export.xlsx', sheetName = 'Sheet1') => {
  console.warn('Excel export not fully implemented. Exporting as CSV instead.');
  exportToCSV(data, filename.replace('.xlsx', '.csv'));
};

export const exportToPDF = async (elementId: string, filename = 'export.pdf') => {
  console.warn('PDF export requires additional library. Please implement with jsPDF or html2pdf.');
  throw new Error('PDF export not implemented');
};

const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};

export const exportVehicles = (vehicles: Vehicle[]) => {
  const processedData = vehicles.map(vehicle => ({
    'Plate Number': vehicle.plateNumber,
    'Make': vehicle.make,
    'Model': vehicle.model,
    'Year': vehicle.year,
    'Status': (vehicle as any).status, // Assuming status exists on Vehicle
    'Mileage': (vehicle as any).mileage || 'N/A',
    'Fuel Type': (vehicle as any).fuelType || 'N/A',
    'Last Maintenance': (vehicle as any).lastMaintenance ? new Date((vehicle as any).lastMaintenance).toLocaleDateString() : 'N/A',
    'Driver': (vehicle as any).assignedDriver ? `${(vehicle as any).assignedDriver.firstName} ${(vehicle as any).assignedDriver.lastName}` : 'Unassigned'
  }));

  exportToCSV(processedData, `vehicles_${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportDrivers = (drivers: Driver[]) => {
  const processedData = drivers.map(driver => ({
    'Employee ID': driver.employeeId,
    'First Name': driver.firstName,
    'Last Name': driver.lastName,
    'Email': driver.email,
    'Phone': (driver as any).phone || 'N/A',
    'Status': (driver as any).status, // Assuming status exists on Driver
    'Availability': (driver as any).availability, // Assuming availability exists on Driver
    'License Number': (driver as any).license?.number || 'N/A',
    'Hire Date': (driver as any).hireDate ? new Date((driver as any).hireDate).toLocaleDateString() : 'N/A'
  }));

  exportToCSV(processedData, `drivers_${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportTrips = (trips: Trip[]) => {
  const processedData = trips.map(trip => ({
    'Trip ID': trip._id,
    'Vehicle': (trip as any).vehicle?.plateNumber || 'N/A',
    'Driver': (trip as any).driver ? `${(trip as any).driver.firstName} ${(trip as any).driver.lastName}` : 'N/A',
    'Start Location': (trip as any).startLocation || 'N/A',
    'End Location': (trip as any).endLocation || 'N/A',
    'Start Time': (trip as any).startTime ? new Date((trip as any).startTime).toLocaleString() : 'N/A',
    'End Time': (trip as any).endTime ? new Date((trip as any).endTime).toLocaleString() : 'N/A',
    'Distance (km)': (trip as any).distance || 'N/A',
    'Status': (trip as any).status, // Assuming status exists on Trip
    'Purpose': (trip as any).purpose || 'N/A'
  }));

  exportToCSV(processedData, `trips_${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportFuelLogs = (fuelLogs: FuelLog[]) => {
  const processedData = fuelLogs.map(log => ({
    'Date': log.date ? new Date(log.date).toLocaleDateString() : 'N/A',
    'Vehicle': (log as any).vehicle?.plateNumber || 'N/A',
    'Driver': (log as any).driver ? `${(log as any).driver.firstName} ${(log as any).driver.lastName}` : 'N/A',
    'Fuel Type': log.fuelType,
    'Quantity (L)': log.quantity.amount,
    'Cost': `$${log.cost.totalAmount}`,
    'Odometer': log.odometer.reading,
    'Station': log.location?.stationName || 'N/A',
    'Efficiency (L/100km)': (log as any).efficiency || 'N/A'
  }));

  exportToCSV(processedData, `fuel_logs_${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportMaintenanceRecords = (records: Maintenance[]) => {
  const processedData = records.map(record => ({
    'Date': record.scheduledDate ? new Date(record.scheduledDate).toLocaleDateString() : 'N/A',
    'Vehicle': (record as any).vehicle?.plateNumber || 'N/A',
    'Type': record.type,
    'Category': record.category,
    'Title': record.title,
    'Description': record.description || 'N/A',
    'Priority': record.priority,
    'Status': (record as any).status, // Assuming status exists on Maintenance
    'Estimated Cost': record.estimatedCost ? `$${record.estimatedCost}` : 'N/A',
    'Actual Cost': (record as any).actualCost ? `$${(record as any).actualCost}` : 'N/A',
    'Service Provider': record.serviceProvider || 'N/A'
  }));

  exportToCSV(processedData, `maintenance_${new Date().toISOString().split('T')[0]}.csv`);
};

interface ExportFilters {
  startDate?: string;
  endDate?: string;
  status?: string;
  search?: string;
  [key: string]: any; 
}

export const exportWithFilters = (data: any[], type: string, filters: ExportFilters = {}) => {
  let filteredData = [...data];

  if (filters.startDate && filters.endDate) {
    const start = new Date(filters.startDate);
    const end = new Date(filters.endDate);
    
    filteredData = filteredData.filter(item => {
      const itemDate = new Date((item as any).createdAt || (item as any).date || (item as any).scheduledDate);
      return itemDate >= start && itemDate <= end;
    });
  }

  if (filters.status && filters.status !== 'all') {
    filteredData = filteredData.filter(item => (item as any).status === filters.status);
  }

  if (filters.search) {
    const searchTerm = filters.search.toLowerCase();
    filteredData = filteredData.filter(item =>
      Object.values(item).some(value =>
        String(value).toLowerCase().includes(searchTerm)
      )
    );
  }

  switch (type) {
    case 'vehicles':
      exportVehicles(filteredData as Vehicle[]);
      break;
    case 'drivers':
      exportDrivers(filteredData as Driver[]);
      break;
    case 'trips':
      exportTrips(filteredData as Trip[]);
      break;
    case 'fuel':
      exportFuelLogs(filteredData as FuelLog[]);
      break;
    case 'maintenance':
      exportMaintenanceRecords(filteredData as Maintenance[]);
      break;
    default:
      exportToCSV(filteredData, `${type}_export_${new Date().toISOString().split('T')[0]}.csv`);
  }
};

interface FleetReportData {
  vehicles?: Vehicle[];
  drivers?: Driver[];
  trips?: Trip[];
  fuelLogs?: FuelLog[];
  maintenance?: Maintenance[];
}

export const exportFleetReport = (data: FleetReportData) => {
  const { vehicles, drivers, trips, fuelLogs, maintenance } = data;
  
  const report = {
    summary: {
      totalVehicles: vehicles?.length || 0,
      activeVehicles: vehicles?.filter(v => (v as any).status === 'active').length || 0,
      totalDrivers: drivers?.length || 0,
      activeDrivers: drivers?.filter(d => (d as any).status === 'active').length || 0,
      totalTrips: trips?.length || 0,
      completedTrips: trips?.filter(t => (t as any).status === 'completed').length || 0,
      totalFuelCost: fuelLogs?.reduce((sum, log) => sum + ((log as any).cost || 0), 0) || 0,
      pendingMaintenance: maintenance?.filter(m => (m as any).status === 'pending').length || 0
    },
    vehicles: vehicles || [],
    drivers: drivers || [],
    trips: trips || [],
    fuelLogs: fuelLogs || [],
    maintenance: maintenance || []
  };

  exportToJSON(report, `fleet_report_${new Date().toISOString().split('T')[0]}.json`);
};

export default {
  exportToCSV,
  exportToJSON,
  exportToExcel,
  exportToPDF,
  exportVehicles,
  exportDrivers,
  exportTrips,
  exportFuelLogs,
  exportMaintenanceRecords,
  exportWithFilters,
  exportFleetReport
};