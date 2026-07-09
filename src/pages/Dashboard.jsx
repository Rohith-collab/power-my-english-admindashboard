import React, { useEffect, useState } from 'react';
import StatCard from '../components/cards/StatCard';
import DashboardChart from '../components/charts/DashboardChart';
import { MdPeople, MdMessage, MdToken, MdAttachMoney, MdMic, MdHistory } from 'react-icons/md';
import { supabase } from '../services/supabase';

const Dashboard = () => {
  const [stats, setStats] = useState([
    { title: 'Total Users', value: '0', icon: <MdPeople />, color: 'blue' },
    { title: "Today's Messages", value: '0', icon: <MdMessage />, color: 'green' },
    { title: "Today's Tokens", value: '0', icon: <MdToken />, color: 'purple' },
    { title: 'Monthly Tokens', value: '0', icon: <MdHistory />, color: 'orange' },
    { title: "Today's Cost", value: '$0.00', icon: <MdAttachMoney />, color: 'red' },
    { title: 'Monthly Cost', value: '$0.00', icon: <MdAttachMoney />, color: 'red' },
    { title: 'Voice Notes', value: '0', icon: <MdMic />, color: 'blue' },
    { title: 'Active Users', value: '0', icon: <MdPeople />, color: 'green' },
  ]);

  const [loading, setLoading] = useState(true);
  const [messageChartData, setMessageChartData] = useState([]);
  const [tokenChartData, setTokenChartData] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch all users to aggregate stats based on the public.users schema provided
        const { data: users, error: usersError } = await supabase
          .from('users')
          .select('*');

        if (usersError) throw usersError;

        if (users) {
          const totalUsers = users.length;
          const activeUsers = users.filter(u => u.status?.toLowerCase() === 'active').length;

          const todayMessages = users.reduce((acc, u) => acc + (u.total_daily_messages || 0), 0);
          const monthlyMessages = users.reduce((acc, u) => acc + (u.total_monthly_messages || 0), 0);
          const totalMessages = users.reduce((acc, u) => acc + (u.total_messages || 0), 0);
          const voiceNotes = users.reduce((acc, u) => acc + (u.total_voice_messages || 0), 0);

          const todayTokens = users.reduce((acc, u) => acc + (Number(u.total_daily_tokens) || 0), 0);
          const monthlyTokens = users.reduce((acc, u) => acc + (Number(u.total_monthly_tokens) || 0), 0);
          
          // Breakdown of total usage across all users
          const sttTokens = users.reduce((acc, u) => acc + (Number(u.total_stt_tokens_used) || 0), 0);
          const modelTokens = users.reduce((acc, u) => acc + (Number(u.total_model_tokens_used) || 0), 0);
          const ttsTokens = users.reduce((acc, u) => acc + (Number(u.total_tts_tokens_used) || 0), 0);

          // Estimated Costs ($0.02 per 1k tokens placeholder)
          const TOKEN_PRICE = 0.00002; 
          const todayCost = todayTokens * TOKEN_PRICE;
          const monthlyCost = monthlyTokens * TOKEN_PRICE;

          setStats([
            { title: 'Total Users', value: totalUsers.toLocaleString(), icon: <MdPeople />, color: 'blue' },
            { title: "Today's Messages", value: todayMessages.toLocaleString(), icon: <MdMessage />, color: 'green' },
            { title: "Today's Tokens", value: formatTokens(todayTokens), icon: <MdToken />, color: 'purple' },
            { title: 'Monthly Tokens', value: formatTokens(monthlyTokens), icon: <MdHistory />, color: 'orange' },
            { title: "Today's Cost", value: `$${todayCost.toFixed(2)}`, icon: <MdAttachMoney />, color: 'red' },
            { title: 'Monthly Cost', value: `$${monthlyCost.toFixed(2)}`, icon: <MdAttachMoney />, color: 'red' },
            { title: 'Voice Notes', value: voiceNotes.toLocaleString(), icon: <MdMic />, color: 'blue' },
            { title: 'Active Users', value: activeUsers.toLocaleString(), icon: <MdPeople />, color: 'green' },
          ]);

          // Bar Graph: Message Activity (Comparing Daily, Monthly, Total)
          setMessageChartData([
            { name: 'Daily', count: todayMessages },
            { name: 'Monthly', count: monthlyMessages },
            { name: 'Total', count: totalMessages }
          ]);

          // Bar Graph: Token Usage (Breakdown by service)
          setTokenChartData([
            { name: 'STT', tokens: sttTokens },
            { name: 'Model', tokens: modelTokens },
            { name: 'TTS', tokens: ttsTokens }
          ]);
        }
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatTokens = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Overview</h1>
          <p className="text-sm text-gray-500">Real-time platform usage from users table</p>
        </div>
        <div className="text-sm text-gray-400">
          {loading ? 'Updating...' : `Last updated: ${new Date().toLocaleTimeString()}`}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardChart
          data={messageChartData}
          title="Message Activity Overview"
          dataKey="count"
          color="#3b82f6"
          type="bar"
        />
        <DashboardChart
          data={tokenChartData}
          title="Total Token Usage by Service"
          dataKey="tokens"
          color="#8b5cf6"
          type="bar"
        />
      </div>
    </div>
  );
};

export default Dashboard;
