import React from 'react';
import StatCard from '../components/cards/StatCard';
import DashboardChart from '../components/charts/DashboardChart';
import { MdAttachMoney, MdMic, MdSmartToy, MdVolumeUp } from 'react-icons/md';

const Costs = () => {
  const costStats = [
    { title: "Today's Total Cost", value: '$4.20', icon: <MdAttachMoney />, color: 'red' },
    { title: "Monthly Total Cost", value: '$128.50', icon: <MdAttachMoney />, color: 'red' },
    { title: "Avg. Daily Cost", value: '$4.14', icon: <MdAttachMoney />, color: 'orange' },
  ];

  const breakdownStats = [
    { title: "STT (Whisper) Cost", value: '$24.50', icon: <MdMic />, color: 'blue' },
    { title: "LLM (GPT-4) Cost", value: '$88.20', icon: <MdSmartToy />, color: 'purple' },
    { title: "TTS (ElevenLabs) Cost", value: '$15.80', icon: <MdVolumeUp />, color: 'orange' },
  ];

  const costHistory = [
    { name: 'Mon', cost: 4.2 },
    { name: 'Tue', cost: 3.8 },
    { name: 'Wed', cost: 5.1 },
    { name: 'Thu', cost: 4.5 },
    { name: 'Fri', cost: 4.2 },
    { name: 'Sat', cost: 3.9 },
    { name: 'Sun', cost: 4.8 },
  ];

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Cost Management</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8">
        {costStats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
        {breakdownStats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="space-y-6">
        <DashboardChart 
          data={costHistory} 
          title="Daily Cost Trend" 
          dataKey="cost" 
          color="#ef4444" 
        />
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">API Usage Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Service</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Usage</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Rate</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">STT (Speech-to-Text)</td>
                  <td className="px-6 py-4 text-sm text-gray-600">4,200 mins</td>
                  <td className="px-6 py-4 text-sm text-gray-600">$0.006 / min</td>
                  <td className="px-6 py-4 text-sm text-gray-900 font-semibold text-right">$25.20</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">LLM (GPT-4o)</td>
                  <td className="px-6 py-4 text-sm text-gray-600">1.2M tokens</td>
                  <td className="px-6 py-4 text-sm text-gray-600">$5.00 / 1M</td>
                  <td className="px-6 py-4 text-sm text-gray-900 font-semibold text-right">$6.00</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">TTS (Voice)</td>
                  <td className="px-6 py-4 text-sm text-gray-600">850k chars</td>
                  <td className="px-6 py-4 text-sm text-gray-600">$0.30 / 1k</td>
                  <td className="px-6 py-4 text-sm text-gray-900 font-semibold text-right">$255.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Costs;
