// src/components/ProfileTab.jsx
// src/components/ProfileTab.jsx
import {
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon
} from '@heroicons/react/24/outline';

export default function ProfileTab({ lawyer }) {
  return (
    <div style={{ padding: '4rem' }} className="max-w-md mx-auto bg-white rounded-xl shadow-md space-y-12 flex flex-col items-center">
      {/* Avatar, Name, Role, Bar Number, Experience */}
      <div className="flex flex-col items-center space-y-2 w-full">
        <img
          src={lawyer.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(lawyer.firstName + ' ' + lawyer.lastName) + '&background=1a365d&color=fff&size=128'}
          alt="Avatar"
          className="w-24 h-24 rounded-full object-cover border border-gray-200 mb-2"
        />
        <h2 className="text-2xl font-bold text-center">{lawyer.firstName} {lawyer.lastName}</h2>
        <span className="text-base text-gray-500 capitalize">{lawyer.role}</span>
        <div className="flex flex-col items-center text-sm text-gray-700 mt-2 space-y-1 w-full">
          <div className="w-full text-center">
            <span className="font-semibold">Bar Number:</span> {lawyer.barNumber || '—'}
          </div>
          <div className="w-full text-center">
            <span className="font-semibold">Experience:</span> {lawyer.yearsOfExperience ?? 0} years
          </div>
        </div>
      </div>

      <hr className="w-full border-t border-gray-200" />

      {/* Practice Areas */}
      <div className="w-full">
        <h3 className="text-lg font-semibold mb-2">Practice Areas</h3>
        <div className="flex flex-wrap gap-2">
          {lawyer.practiceAreas?.length ? lawyer.practiceAreas.map((area, i) => (
            <span
              key={i}
              className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded"
            >
              {area}
            </span>
          )) : <span className="text-gray-400">—</span>}
        </div>
      </div>

      {/* Specialties */}
      <div className="w-full">
        <h3 className="text-lg font-semibold mb-2">Specialties</h3>
        <div className="flex flex-wrap gap-2">
          {lawyer.specialties?.length ? lawyer.specialties.map((s, i) => (
            <span
              key={i}
              className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded"
            >
              {s}
            </span>
          )) : <span className="text-gray-400">—</span>}
        </div>
      </div>

      <hr className="w-full border-t border-gray-200" />

      {/* About */}
      <div className="w-full">
        <h3 className="text-lg font-semibold mb-2">About</h3>
        <p className="text-gray-700">{lawyer.bio || 'No bio provided.'}</p>
      </div>

      {/* Contact */}
      <div className="w-full space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <EnvelopeIcon style={{ width: 20, height: 20 }} className="text-gray-500" />
          <span>{lawyer.email}</span>
        </div>
        <div className="flex items-center gap-2">
          <PhoneIcon style={{ width: 20, height: 20 }} className="text-gray-500" />
          <span>{lawyer.contact_phone || '—'}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPinIcon style={{ width: 20, height: 20 }} className="text-gray-500" />
          <span>{lawyer.address || '—'}</span>
        </div>
      </div>
    </div>
  );
}
