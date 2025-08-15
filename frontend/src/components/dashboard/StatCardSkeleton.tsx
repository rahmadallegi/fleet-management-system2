
import React from 'react';

const StatCardSkeleton: React.FC = () => {
  return (
    <div className="card p-6">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="ml-5 w-0 flex-1">
          <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </div>
      <div className="mt-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
      </div>
    </div>
  );
};

export default StatCardSkeleton;
