
import React from 'react';
import { Route } from 'lucide-react';

interface ActiveTrip {
  tripNumber?: string;
  purpose?: string;
}

interface ActiveTripsProps {
  loading: boolean;
  activeTrips: ActiveTrip[] | undefined;
}

const ActiveTrips: React.FC<ActiveTripsProps> = ({ loading, activeTrips }) => {
  if (loading) {
    return (
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Active Trips</h3>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="ml-4">
                  <div className="h-4 bg-gray-200 rounded animate-pulse mb-1 w-24"></div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-32"></div>
                </div>
              </div>
              <div className="text-right">
                <div className="h-4 bg-gray-200 rounded animate-pulse mb-1 w-16"></div>
                <div className="h-3 bg-gray-200 rounded animate-pulse w-12"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Active Trips</h3>
      <div className="space-y-4">
        {activeTrips?.length > 0 ? (
          activeTrips.slice(0, 3).map((trip, index) => (
            <div key={index} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Route className="w-5 h-5 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">
                    {trip.tripNumber || `Trip #${index + 1}`}
                  </p>
                  <p className="text-sm text-gray-500">
                    {trip.purpose || 'In Progress'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Active</p>
                <p className="text-sm text-gray-500">In Progress</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <Route className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No active trips</h3>
            <p className="mt-1 text-sm text-gray-500">All vehicles are currently available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActiveTrips;
