
import React from 'react';

interface LicenseInformationFormProps {
  formData: any;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  errors: any;
}

const LicenseInformationForm: React.FC<LicenseInformationFormProps> = ({ formData, handleInputChange, errors }) => {
  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-4">License Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            License Number *
          </label>
          <input
            type="text"
            name="license.number"
            value={formData.license.number}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
              errors['license.number'] ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="D123456789"
          />
          {errors['license.number'] && (
            <p className="text-sm text-red-600 mt-1">{errors['license.number']}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            License Type
          </label>
          <select
            name="license.type"
            value={formData.license.type}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="regular">Regular</option>
            <option value="commercial">Commercial (CDL)</option>
            <option value="motorcycle">Motorcycle</option>
            <option value="chauffeur">Chauffeur</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Issue Date
          </label>
          <input
            type="date"
            name="license.issueDate"
            value={formData.license.issueDate}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expiry Date *
          </label>
          <input
            type="date"
            name="license.expiryDate"
            value={formData.license.expiryDate}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
              errors['license.expiryDate'] ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors['license.expiryDate'] && (
            <p className="text-sm text-red-600 mt-1">{errors['license.expiryDate']}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default LicenseInformationForm;
