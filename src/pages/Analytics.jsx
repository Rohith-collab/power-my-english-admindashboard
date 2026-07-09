import React from 'react';
import DashboardChart from '../components/charts/DashboardChart';
import StatCard from '../components/cards/StatCard';
import { MdTrendingUp, MdShowChart, MdBarChart } from 'react-icons/md';

const Analytics = () => {
  const analyticsData = [
    { name: 'Jan', messages: 4000, cost: 240, users: 400 },
    { name: 'Feb', messages: 3000, cost: 139, users: 450 },
    { name: 'Mar', messages: 2000, cost: 980, users: 500 },
    { name: 'Apr', messages: 2780, cost: 390, users: 600 },
    { name: 'May', messages: 1890, cost: 480, users: 750 },
    { name: 'Jun', messages: 2390, cost: 380, users: 900 },
    { name: 'Jul', messages: 3490, cost: 430, users: 1240 },
  ];

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-xl md:text-2xl font-bold text-gray-800 mb-6">Detailed Analytics</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-8">
        <StatCard title="Growth Rate" value="+15.4%" icon={<MdTrendingUp />} color="green" />
        <StatCard title="Avg. Messages/User" value="42" icon={<MdShowChart />} color="blue" />
        <StatCard title="Retention Rate" value="88%" icon={<MdBarChart />} color="purple" />
      </div>

      <div className="space-y-6 pb-6">
        <DashboardChart 
          data={analyticsData} 
          title="Monthly Message Growth" 
          dataKey="messages" 
          color="#10b981" 
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DashboardChart 
            data={analyticsData} 
            title="User Acquisition" 
            dataKey="users" 
            color="#3b82f6" 
          />
          <DashboardChart 
            data={analyticsData} 
            title="Revenue Trend" 
            dataKey="cost" 
            color="#f59e0b" 
          />
        </div>
      </div>
    </div>
  );
};

export default Analytics;
