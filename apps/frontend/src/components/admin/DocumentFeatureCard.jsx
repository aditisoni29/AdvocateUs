import { useNavigate } from "react-router-dom";

function isValidObjectId(id) {
  return /^[a-f\d]{24}$/i.test(id);
}

const DocumentFeatureCard = ({ title, api, description, action, docId }) => {
  const navigate = useNavigate();

  const routeMap = {
    "View PDF": docId ? `/view-all/${docId}` : null,
    "Convert File": "/convert",
    "Manage PDFs": "/merge-split",
    "Start Signing": "/sign",
    "Generate Doc": "/generate",
      "View History": docId ? `/versions/${docId}` : null,
    "Collaborate": "/collaborate",
    "Capture File": "/capture",
    "Upload": "/upload",
  };

  const handleClick = () => {
    const route = routeMap[action];
    if (!route || (action === "View PDF" && !isValidObjectId(docId))) {
      alert("Please select a valid document first");
      return;
    }
    navigate(route);
  };

  return (
    <div className="flex flex-col justify-between h-full bg-gray-50 border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition">
      <div>
        <h4 className="text-lg font-bold text-gray-700">{title}</h4>
        <p className="text-sm text-gray-500 mb-1"><strong>API:</strong> {api}</p>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      <button
        onClick={handleClick}
        className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
      >
        {action}
      </button>
    </div>
  );
};

export default DocumentFeatureCard;
