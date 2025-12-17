'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { ArrowUpTrayIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function EmailLists() {
  const { token } = useAuth();
  const [lists, setLists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newList, setNewList] = useState('');
  const [importing, setImporting] = useState<string | null>(null); // listId being imported to
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchLists = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiUrl}/api/email-campaigns/lists`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setLists(data);
    } catch (error) {
      console.error('Error fetching lists:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchLists();
  }, [token]);

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newList.trim()) return;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      await fetch(`${apiUrl}/api/email-campaigns/lists`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: newList })
      });
      setNewList('');
      fetchLists();
    } catch (error) {
      console.error('Error creating list:', error);
    }
  };

  const handleImportClick = (listId: string) => {
    setImporting(listId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !importing) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiUrl}/api/email-campaigns/lists/${importing}/import`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const result = await res.json();

      if (result.success) {
        alert(`Successfully imported ${result.importedCount} subscribers!`);
        fetchLists();
      } else {
        alert('Import failed: ' + result.error);
      }
    } catch (error) {
      console.error('Import error:', error);
      alert('Import failed');
    } finally {
      setImporting(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Email Lists</h1>
      </div>

      {/* Create List */}
      <div className="bg-white dark:bg-[#1E1E1E] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
        <form onSubmit={handleCreateList} className="flex gap-4">
          <input
            type="text"
            value={newList}
            onChange={(e) => setNewList(e.target.value)}
            placeholder="New list name..."
            className="flex-1 rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-800 focus:ring-primary-500 focus:border-primary-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
          >
            Create List
          </button>
        </form>
      </div>

      {/* Lists Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lists.map((list) => (
          <div key={list.id} className="bg-white dark:bg-[#1E1E1E] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col justify-between h-48">
            <div>
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white truncate">{list.name}</h3>
                {/* Placeholder for delete/edit actions */}
              </div>
              <p className="text-sm text-gray-500 mt-1">Created on {new Date(list.createdAt).toLocaleDateString()}</p>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{list._count?.subscribers || 0}</p>
                <p className="text-sm text-gray-500">Subscribers</p>
              </div>

              <button
                onClick={() => handleImportClick(list.id)}
                className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-medium text-sm"
              >
                <ArrowUpTrayIcon className="w-4 h-4" />
                <span>Import CSV</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".csv"
        className="hidden"
      />
    </div>
  );
}
