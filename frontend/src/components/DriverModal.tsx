
import React, { useState, useEffect } from 'react';
import { X, User, Save, Loader } from 'lucide-react';
import PersonalInformationForm from './driver/PersonalInformationForm';
import LicenseInformationForm from './driver/LicenseInformationForm';
import EmergencyContactForm from './driver/EmergencyContactForm';
import { validateDriverForm } from '../utils/validation';

interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface License {
  number: string;
  type: 'regular' | 'commercial' | 'motorcycle' | 'chauffeur';
  issueDate: string;
  expiryDate: string;
  issuingAuthority: string;
}

interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

interface Driver {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  employeeId: string;
  dateOfBirth: string;
  address: Address;
  license: License;
  emergencyContact: EmergencyContact;
}

type DriverFormData = Omit<Driver, '_id'>;

interface DriverModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (driver: DriverFormData) => Promise<void>;
  driver?: Driver | null;
}

const DriverModal: React.FC<DriverModalProps> = ({ isOpen, onClose, onSave, driver = null }) => {
  const [formData, setFormData] = useState<DriverFormData>({
    firstName: driver?.firstName || '',
    lastName: driver?.lastName || '',
    email: driver?.email || '',
    phone: driver?.phone || '',
    employeeId: driver?.employeeId || '',
    dateOfBirth: driver?.dateOfBirth || '',
    address: {
      street: driver?.address?.street || '',
      city: driver?.address?.city || '',
      state: driver?.address?.state || '',
      zipCode: driver?.address?.zipCode || '',
      country: driver?.address?.country || 'USA'
    },
    license: {
      number: driver?.license?.number || '',
      type: driver?.license?.type || 'regular',
      issueDate: driver?.license?.issueDate || '',
      expiryDate: driver?.license?.expiryDate || '',
      issuingAuthority: driver?.license?.issuingAuthority || ''
    },
    emergencyContact: {
      name: driver?.emergencyContact?.name || '',
      relationship: driver?.emergencyContact?.relationship || '',
      phone: driver?.emergencyContact?.phone || ''
    }
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (driver) {
      setFormData(driver);
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        employeeId: '',
        dateOfBirth: '',
        address: { street: '', city: '', state: '', zipCode: '', country: 'USA' },
        license: { number: '', type: 'regular', issueDate: '', expiryDate: '', issuingAuthority: '' },
        emergencyContact: { name: '', relationship: '', phone: '' }
      });
    }
  }, [driver]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const newErrors = validateDriverForm(formData);
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error: any) {
      console.error('Error saving driver:', error);
      setErrors({ submit: error.message || 'Failed to save driver' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <User className="h-6 w-6 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              {driver ? 'Edit Driver' : 'Add New Driver'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}

          <PersonalInformationForm formData={formData} handleInputChange={handleInputChange} errors={errors} />
          <LicenseInformationForm formData={formData} handleInputChange={handleInputChange} errors={errors} />
          <EmergencyContactForm formData={formData} handleInputChange={handleInputChange} />

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{loading ? 'Saving...' : 'Save Driver'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DriverModal;
