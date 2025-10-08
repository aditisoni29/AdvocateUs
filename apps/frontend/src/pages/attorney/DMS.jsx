import React from 'react';
import { Link } from 'react-router-dom';

const DMS = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Document Management System</h1>
        <p className="text-gray-600">Access tools to convert, merge/split, sign and capture files.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link to="/convert" className="block border rounded-lg p-4 hover:shadow">
          <h3 className="text-lg font-medium">Convert</h3>
          <p className="text-sm text-gray-600">Convert PDFs to/from popular formats.</p>
        </Link>
        <Link to="/merge-split" className="block border rounded-lg p-4 hover:shadow">
          <h3 className="text-lg font-medium">Merge & Split</h3>
          <p className="text-sm text-gray-600">Combine multiple PDFs or split into parts.</p>
        </Link>
        <Link to="/sign" className="block border rounded-lg p-4 hover:shadow">
          <h3 className="text-lg font-medium">Sign</h3>
          <p className="text-sm text-gray-600">Electronically sign documents securely.</p>
        </Link>
        <Link to="/capture" className="block border rounded-lg p-4 hover:shadow">
          <h3 className="text-lg font-medium">Capture</h3>
          <p className="text-sm text-gray-600">Scan or capture files and upload quickly.</p>
        </Link>
      </div>
    </div>
  );
};

export default DMS;


