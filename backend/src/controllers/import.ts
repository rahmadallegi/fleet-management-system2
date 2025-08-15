import { Request, Response } from 'express';
import * as XLSX from 'xlsx';
import Vehicle from '../models/Vehicle';
import { IVehicle } from '../models/Vehicle'; // Import IVehicle interface

export const importVehicles = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet);

    const vehiclesToInsert: IVehicle[] = [];

    for (const row of data as any[]) {
      // Map Excel columns to Vehicle model properties
      const vehicleData: Partial<IVehicle> = {
        srNo: row['Sr. No']?.toString(), // Assuming 'Sr. No' is the column name in Excel
        make: row['Make']?.toString(),
        model: row['Model']?.toString(),
        // Assuming 'نوع السيارة' maps to 'type' in the model
        type: row['نوع السيارة']?.toString() as IVehicle['type'],
        plateNumber: row['Plate Number']?.toString(), // Assuming 'Plate Number' is a column in Excel
        year: row['Year'] ? parseInt(row['Year'].toString()) : undefined, // Assuming 'Year' is a column in Excel
        fuelType: row['Fuel Type']?.toString() as IVehicle['fuelType'], // Assuming 'Fuel Type' is a column in Excel
        color: row['Color']?.toString(), // Assuming 'Color' is a column in Excel
        // Add other properties as needed based on your Excel file and Vehicle model
      };

      // Basic validation (you can add more comprehensive validation)
      if (!vehicleData.make || !vehicleData.model || !vehicleData.plateNumber || !vehicleData.type || !vehicleData.year || !vehicleData.fuelType) {
        console.warn('Skipping row due to missing required fields:', row);
        continue; // Skip rows with missing required data
      }

      // Ensure 'type' and 'fuelType' are valid enum values
      const validVehicleTypes = ['car', 'truck', 'van', 'motorcycle', 'bus', 'trailer', 'other'];
      if (vehicleData.type && !validVehicleTypes.includes(vehicleData.type)) {
        console.warn(`Invalid vehicle type '${vehicleData.type}' in row:`, row);
        vehicleData.type = 'other'; // Default to 'other' or handle error as appropriate
      }

      const validFuelTypes = ['gasoline', 'diesel', 'electric', 'hybrid', 'lpg', 'cng', 'other'];
      if (vehicleData.fuelType && !validFuelTypes.includes(vehicleData.fuelType)) {
        console.warn(`Invalid fuel type '${vehicleData.fuelType}' in row:`, row);
        vehicleData.fuelType = 'other'; // Default to 'other' or handle error as appropriate
      }

      // Add createdBy (assuming user is authenticated and req.user contains user info)
      // You'll need to adjust this based on how your authentication works
      if (req.user && req.user._id) {
        vehicleData.createdBy = req.user._id;
      } else {
        // Handle case where createdBy is missing (e.g., assign a default user or return an error)
        console.warn('createdBy user ID is missing for row:', row);
        continue;
      }

      vehiclesToInsert.push(vehicleData as IVehicle);
    }

    if (vehiclesToInsert.length === 0) {
      return res.status(400).json({ message: 'No valid vehicle data found in the file.' });
    }

    const result = await Vehicle.insertMany(vehiclesToInsert, { ordered: false }); // ordered: false to continue on errors

    res.status(201).json({
      message: `${result.length} vehicles imported successfully.`,
      importedCount: result.length,
      // You might want to return details about skipped/failed rows here
    });
  } catch (error: any) {
    console.error('Error importing vehicles:', error);
    res.status(500).json({ message: 'Failed to import vehicles.', error: error.message });
  }
};