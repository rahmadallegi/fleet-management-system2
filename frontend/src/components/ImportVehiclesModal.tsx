import React, { useState } from 'react';
import { X, UploadCloud, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import axios from 'axios'; // Assuming axios is used for API calls

interface ImportVehiclesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
}

const ImportVehiclesModal: React.FC<ImportVehiclesModalProps> = ({ isOpen, onClose, onImportSuccess }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error' | 'uploading'>('idle');
  const [message, setMessage] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
      setUploadStatus('idle');
      setMessage('');
    } else {
      setSelectedFile(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage('Please select a file to upload.');
      setUploadStatus('error');
      return;
    }

    setUploading(true);
    setUploadStatus('uploading');
    setMessage('Uploading and importing...');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      // Assuming your backend API is at /api/import/vehicles
      const response = await axios.post('/api/import/vehicles', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          // Add authorization header if your API requires it
          // 'Authorization': `Bearer ${yourAuthToken}`,
        },
      });

      setUploadStatus('success');
      setMessage(response.data.message || 'Vehicles imported successfully!');
      onImportSuccess(); // Notify parent component of success
      setSelectedFile(null); // Clear selected file
    } catch (error: any) {
      setUploadStatus('error');
      setMessage(error.response?.data?.message || 'Failed to import vehicles. Please try again.');
      console.error('Import error:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setUploading(false);
    setUploadStatus('idle');
    setMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex justify-center items-center">
      <div className="relative p-8 bg-white w-96 mx-auto rounded-lg shadow-lg">
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          onClick={handleClose}
        >
          <X className="h-6 w-6" />
        </button>

        <h3 className="text-xl font-semibold text-gray-900 mb-4">Import Vehicles</h3>

        <div className="mb-4">
          <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <UploadCloud className="w-8 h-8 mb-3 text-gray-400" />
              <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
              <p className="text-xs text-gray-500">Excel/CSV (Max 10MB)</p>
            </div>
            <input id="file-upload" type="file" className="hidden" accept=".xlsx, .xls, .csv" onChange={handleFileChange} />
          </label>
          {selectedFile && (
            <p className="mt-2 text-sm text-gray-600">Selected file: <span className="font-medium">{selectedFile.name}</span></p>
          )}
        </div>

        {uploadStatus !== 'idle' && message && (
          <div className={`flex items-center p-3 rounded-md mb-4 ${
            uploadStatus === 'success' ? 'bg-green-100 text-green-800' :
            uploadStatus === 'error' ? 'bg-red-100 text-red-800' :
            'bg-blue-100 text-blue-800'
          }`}>
            {uploadStatus === 'success' && <CheckCircle className="h-5 w-5 mr-2" />}
            {uploadStatus === 'error' && <AlertCircle className="h-5 w-5 mr-2" />} 
            {uploadStatus === 'uploading' && <RefreshCw className="h-5 w-5 mr-2 animate-spin" />} 
            <p className="text-sm">{message}</p>
          </div>
        )}

        <div className="flex justify-end space-x-2">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            disabled={uploading}
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50"
            disabled={!selectedFile || uploading}
          >
            {uploading ? 'Importing...' : 'Import'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportVehiclesModal;
