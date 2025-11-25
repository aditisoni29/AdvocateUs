// src/components/DocumentUploadForm.jsx

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FiUploadCloud } from 'react-icons/fi';
import documentService from '../../services/client/documentService';

const DocumentUploadForm = () => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFiles([...e.target.files]);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error('Please select at least one file to upload.');
      return;
    }

    setIsUploading(true);

    // Iterate through each selected file
    const uploadPromises = selectedFiles.map(async (file) => {
      // Build the "extra" object that MUST contain title & uploadedBy
      const extra = {
        title: file.name, // you can change this to a user‐entered title
        uploadedBy: 'devUser123', // replace with actual user ID when you have auth
        // If you want to send sharedWith, do:
        // sharedWith: JSON.stringify(['userA', 'userB']),
      };

      try {
        // Call our service which does POST /documents/upload
        const document = await documentService.uploadDocument(file, extra);

        toast.success(
          <span>
            ✅ Uploaded <strong>{file.name}</strong>
            <br />
            <a
              href={`/view/${document._id}`}
              className="underline text-blue-500"
              target="_blank"
              rel="noopener noreferrer"
            >
              View Now
            </a>
          </span>
        );
      } catch (err) {
        toast.error(`❌ Failed to upload ${file.name}`);
        console.error(err);
      }
    });

    await Promise.all(uploadPromises);
    setSelectedFiles([]);
    setIsUploading(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-md mt-10">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center">
        <FiUploadCloud className="mr-2 text-blue-600" /> Upload Documents
      </h2>

      <div className="flex flex-col gap-4">
        <input
          type="file"
          multiple
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-700
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-lg file:border-0
                     file:text-sm file:font-semibold
                     file:bg-gradient-to-r file:from-blue-500 file:to-blue-600
                     file:text-white
                     hover:file:from-blue-600 hover:file:to-blue-700
                     file:shadow-sm hover:file:shadow-md
                     file:transition-all file:duration-200
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        />

        <button
          onClick={handleUpload}
          disabled={isUploading}
          className="px-6 py-3 text-white font-semibold bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 
                     disabled:opacity-60 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-sm
                     focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                     active:transform active:scale-[0.98]"
        >
          {isUploading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Uploading...
            </span>
          ) : (
            'Upload Selected Files'
          )}
        </button>
      </div>

      {selectedFiles.length > 0 && (
        <ul className="mt-4 text-sm text-gray-700 list-disc pl-5">
          {selectedFiles.map((file, idx) => (
            <li key={idx}>{file.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default DocumentUploadForm;
