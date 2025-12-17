'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';

export default function CreateNewsletter() {
  const { token } = useAuth();
  const router = useRouter();
  const [lists, setLists] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    subject: '',
    listId: '',
    htmlContent: '',
    name: '' // Internal name
  });

  useEffect(() => {
    if (token) {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      fetch(`${apiUrl}/api/email-campaigns/lists`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => setLists(data))
      .catch(err => console.error(err));
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      // 1. Create Campaign
      const createRes = await fetch(`${apiUrl}/api/email-campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const campaign = await createRes.json();

      if (campaign.id) {
        // 2. Send Immediately (simplified workflow)
        await fetch(`${apiUrl}/api/email-campaigns/${campaign.id}/send`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });

        router.push('/email/dashboard');
      }
    } catch (error) {
      console.error('Error sending campaign:', error);
      alert('Failed to send campaign');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Create Newsletter</h1>
        <p className="text-gray-500 mt-2">Design and send a new email campaign.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-[#1E1E1E] p-8 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Campaign Name (Internal)
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-800 focus:ring-primary-500 focus:border-primary-500"
              placeholder="e.g. June Newsletter"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Recipient List
            </label>
            <select
              required
              value={formData.listId}
              onChange={(e) => setFormData({ ...formData, listId: e.target.value })}
              className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-800 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Select a list...</option>
              {lists.map(list => (
                <option key={list.id} value={list.id}>
                  {list.name} ({list._count?.subscribers || 0} subscribers)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Subject Line
          </label>
          <input
            type="text"
            required
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-800 focus:ring-primary-500 focus:border-primary-500"
            placeholder="e.g. You won't believe this offer..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Email Content (HTML)
          </label>
          <textarea
            required
            rows={12}
            value={formData.htmlContent}
            onChange={(e) => setFormData({ ...formData, htmlContent: e.target.value })}
            className="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-800 focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
            placeholder="<h1>Hello World</h1>"
          />
          <p className="text-xs text-gray-500 mt-2">
            Tip: You can use basic HTML here. For now, this is a raw HTML editor.
          </p>
        </div>

        <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sending...
              </>
            ) : 'Send Newsletter'}
          </button>
        </div>
      </form>
    </div>
  );
}
