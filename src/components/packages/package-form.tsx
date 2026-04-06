'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { log } from "@/lib/utils/logger";

interface PackageFormProps {
  initialData?: {
    id: string;
    name: string;
    durationDays: number;
    price: number;
  };
  onSuccess?: () => void;
}

export function PackageForm({ initialData, onSuccess }: PackageFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    durationDays: initialData?.durationDays || 30,
    price: initialData?.price || 0,
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'durationDays' || name === 'price' ? parseFloat(value) : value,
    }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (!formData.name || formData.durationDays <= 0 || formData.price < 0) {
        throw new Error('Please fill in all fields correctly');
      }

      const method = initialData ? 'PATCH' : 'POST';
      const url = initialData
        ? `/api/packages/${initialData.id}`
        : '/api/packages';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save package');
      }

      const result = await response.json();
      log('info', `Package ${initialData ? 'updated' : 'created'}`, {
        packageId: result.id,
        name: result.name,
      });

      setSuccess(
        `Package ${initialData ? 'updated' : 'created'} successfully!`
      );

      // Reset form if creating new
      if (!initialData) {
        setFormData({ name: '', durationDays: 30, price: 0 });
      }

      if (onSuccess) {
        setTimeout(onSuccess, 1000);
      } else {
        setTimeout(() => router.refresh(), 1500);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      log('error', 'Package operation failed', { error: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {initialData ? 'Update Package' : 'Create New Package'}
      </h3>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded p-4 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded p-4 text-green-700">
          {success}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Package Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="e.g., Monthly Membership"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label
            htmlFor="durationDays"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Duration (days)
          </label>
          <input
            id="durationDays"
            name="durationDays"
            type="number"
            value={formData.durationDays}
            onChange={handleInputChange}
            min="1"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label
            htmlFor="price"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Price ($)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            value={formData.price}
            onChange={handleInputChange}
            min="0"
            step="0.01"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="mt-6">
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Saving...' : initialData ? 'Update Package' : 'Create Package'}
        </button>
      </div>
    </form>
  );
}
