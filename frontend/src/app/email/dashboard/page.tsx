'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import Link from 'next/link';

export default function EmailDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [recentCampaigns, setRecentCampaigns] = useState<any[]>([]);
  const [lists, setLists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

        // Fetch campaigns
        const campaignsRes = await fetch(`${apiUrl}/api/email-campaigns`, { headers });
        const campaigns = await campaignsRes.json();
        setRecentCampaigns(campaigns.slice(0, 5));

        // Fetch lists
        const listsRes = await fetch(`${apiUrl}/api/email-campaigns/lists`, { headers });
        const listsData = await listsRes.json();
        setLists(listsData);

        // Calculate stats
        const totalSent = campaigns.reduce((acc: number, curr: any) => acc + (curr.sentCount || 0), 0);
        const totalOpen = campaigns.reduce((acc: number, curr: any) => acc + (curr.openCount || 0), 0);
        const openRate = totalSent > 0 ? (totalOpen / totalSent) * 100 : 0;

        setStats({
          totalSent,
          openRate: openRate.toFixed(1),
          totalSubscribers: listsData.reduce((acc: number, curr: any) => acc + (curr._count?.subscribers || 0), 0)
        });

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchData();
    } else {
      setLoading(false); // Stop loading if no token
    }
  }, [token]);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Email Marketing Dashboard</h1>
        <div className="space-x-4">
           <Link href="/email/lists" className="text-primary-600 hover:text-primary-700 font-medium">Manage Lists</Link>
           <Link href="/email/new" className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">Create Newsletter</Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#1E1E1E] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Subscribers</h3>
          <p className="text-3xl font-bold mt-2">{stats?.totalSubscribers || 0}</p>
        </div>
        <div className="bg-white dark:bg-[#1E1E1E] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Emails Sent</h3>
          <p className="text-3xl font-bold mt-2">{stats?.totalSent || 0}</p>
        </div>
        <div className="bg-white dark:bg-[#1E1E1E] p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Avg. Open Rate</h3>
          <p className="text-3xl font-bold mt-2 text-green-500">{stats?.openRate || 0}%</p>
        </div>
      </div>

      {/* Recent Campaigns */}
      <div className="bg-white dark:bg-[#1E1E1E] rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-semibold">Recent Newsletters</h2>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {recentCampaigns.map((campaign) => (
            <div key={campaign.id} className="p-6 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">{campaign.name}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{campaign.subject}</p>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Sent</p>
                  <p className="font-medium">{campaign.sentCount}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Opens</p>
                  <p className="font-medium">{campaign.openCount}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium
                  ${campaign.status === 'COMPLETED' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                    campaign.status === 'DRAFT' ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' : 'bg-blue-100 text-blue-800'}`}>
                  {campaign.status}
                </span>
              </div>
            </div>
          ))}
          {recentCampaigns.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No campaigns sent yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
