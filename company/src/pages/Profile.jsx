import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiPhone, FiMapPin, FiBriefcase, FiShield } from 'react-icons/fi';

const Profile = () => {
  const { company } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Profile</h1>
        <p className="text-gray-500">View your company profile information</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-32"></div>
        <div className="px-6 pb-6">
          <div className="relative -mt-16 mb-4">
            <div className="w-24 h-24 bg-white rounded-full p-1 shadow-lg">
              <div className="w-full h-full bg-emerald-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-3xl">
                  {company?.name?.charAt(0).toUpperCase() || 'C'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-2xl font-bold text-gray-800">{company?.name}</h2>
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              company?.status === 'APPROVED' 
                ? 'bg-green-100 text-green-700' 
                : 'bg-yellow-100 text-yellow-700'
            }`}>
              {company?.status}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <FiUser className="w-4 h-4" /> Company Details
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-600">
                  <FiBriefcase className="w-4 h-4" />
                  <span>Industry: {company?.industry}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <FiShield className="w-4 h-4" />
                  <span>Size: {company?.size} employees</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <FiShield className="w-4 h-4" />
                  <span>GST: {company?.gst}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <FiUser className="w-4 h-4" /> Owner Details
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-600">
                  <FiUser className="w-4 h-4" />
                  <span>Owner: {company?.owner}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <FiMail className="w-4 h-4" />
                  <span>{company?.email}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <FiPhone className="w-4 h-4" />
                  <span>{company?.phone}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-3">
              <FiMapPin className="w-4 h-4" /> Address
            </h3>
            <p className="text-gray-600">{company?.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
