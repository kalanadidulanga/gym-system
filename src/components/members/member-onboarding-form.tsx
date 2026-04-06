'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { log } from "@/lib/utils/logger";

interface MemberOnboardingFormProps {
  packages: Array<{ id: string; name: string; durationDays: number; price: number }>;
  devices: Array<{ id: string; name: string; location: string }>;
}

export function MemberOnboardingForm({
  packages,
  devices,
}: MemberOnboardingFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    packageId: '',
    deviceId: '',
    deviceUserId: '',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Validate form
      if (
        !formData.name ||
        !formData.phone ||
        !formData.packageId ||
        !formData.deviceId ||
        !formData.deviceUserId
      ) {
        throw new Error('All fields are required');
      }

      // Call onboarding API
      const response = await fetch('/api/members/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to onboard member');
      }

      const result = await response.json();
      log('info', 'Member onboarded successfully', {
        memberId: result.member.id,
        name: result.member.name,
      });

      setSuccess(
        `Member ${result.member.name} onboarded successfully!`
      );

      // Reset form
      setFormData({
        name: '',
        phone: '',
        packageId: '',
        deviceId: '',
        deviceUserId: '',
      });

      // Redirect to member details
      setTimeout(
        () => router.push(`/members/${result.member.id}`),
        1500
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      log('error', 'Onboarding failed', { error: message });
    } finally {
      setLoading(false);
    }
  };

  const selectedPackage = packages.find((p) => p.id === formData.packageId);

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] p-6 space-y-6"
      >
        <h2 className="text-[20px] font-bold text-gray-900">Add New Member</h2>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded p-4 text-green-700">
            {success}
          </div>
        )}

        {/* Member Details Section */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Member Details
          </h3>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="John Doe"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="+1-555-0123"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Package Section */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Select Package
          </h3>
          <div>
            <label
              htmlFor="packageId"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Membership Package
            </label>
            <select
              id="packageId"
              name="packageId"
              value={formData.packageId}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Select a package --</option>
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} ({pkg.durationDays} days) - ${pkg.price}
                </option>
              ))}
            </select>

            {selectedPackage && (
              <div className="mt-3 p-3 bg-blue-50 rounded text-sm text-gray-700">
                <p>
                  <strong>Duration:</strong> {selectedPackage.durationDays} days
                </p>
                <p>
                  <strong>Price:</strong> ${selectedPackage.price}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Device & Biometric Section */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Biometric Enrollment
          </h3>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="deviceId"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Access Device
              </label>
              <select
                id="deviceId"
                name="deviceId"
                value={formData.deviceId}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- Select a device --</option>
                {devices.map((device) => (
                  <option key={device.id} value={device.id}>
                    {device.name} ({device.location})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="deviceUserId"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Device User ID
              </label>
              <input
                id="deviceUserId"
                name="deviceUserId"
                type="text"
                value={formData.deviceUserId}
                onChange={handleInputChange}
                placeholder="e.g., 12345"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                The device user ID assigned during fingerprint enrollment
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="border-t pt-6">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Processing...' : 'Complete Onboarding'}
          </button>
        </div>
      </form>
    </div>
  );
}
