// src/components/ProfileTab.jsx
// src/components/ProfileTab.jsx
import {
  BriefcaseIcon,
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
} from '@heroicons/react/24/outline';

export default function ProfileTab({ lawyer }) {
  return (
    <div className="space-y-6">
      {/* Practice Areas */}
      <div>
        <h3 className="text-lg font-medium mb-2">Practice Areas</h3>
        <div className="flex flex-wrap gap-2">
          {lawyer.practiceAreas?.map((area, i) => (
            <span
              key={i}
              className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded"
            >
              {area}
            </span>
          ))}
        </div>
      </div>

      {/* Specialties */}
      <div>
        <h3 className="text-lg font-medium mb-2">Specialties</h3>
        <div className="flex flex-wrap gap-2">
          {lawyer.specialties?.map((s, i) => (
            <span
              key={i}
              className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Experience */}
      <div className="flex items-center gap-2">
        <BriefcaseIcon className="w-5 h-5 text-gray-500" />
        <p className="text-gray-700">
          {lawyer.yearsOfExperience ?? 0} years experience
        </p>
      </div>

      {/* Bio */}
      <div>
        <h3 className="text-lg font-medium mb-2">About</h3>
        <p className="text-gray-700">{lawyer.bio || 'No bio provided.'}</p>
      </div>

      {/* Contact */}
      <div className="space-y-1 text-sm text-gray-600">
        <p className="flex items-center gap-2">
          <EnvelopeIcon className="w-5 h-5 text-gray-500" />
          {lawyer.email}
        </p>
        <p className="flex items-center gap-2">
          <PhoneIcon className="w-5 h-5 text-gray-500" />
          {lawyer.contact_phone || '—'}
        </p>
        <p className="flex items-center gap-2">
          <MapPinIcon className="w-5 h-5 text-gray-500" />
          {lawyer.address || '—'}
        </p>
      </div>
    </div>
);
}
