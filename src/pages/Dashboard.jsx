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
          
          const sttTokens = users.reduce((acc, u) => acc + (Number(u.total_stt_tokens_used) || 0), 0);
          const modelTokens = users.reduce((acc, u) => acc + (Number(u.total_model_tokens_used) || 0), 0);
          const ttsTokens = users.reduce((acc, u) => acc + (Number(u.total_tts_tokens_used) || 0), 0);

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

          setMessageChartData([
            { name: 'Daily', count: todayMessages },
            { name: 'Monthly', count: monthlyMessages },
            { name: 'Total', count: totalMessages }
          ]);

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
    <div className="p-4 md:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-2">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">Overview</h1>
          <p className="text-xs md:text-sm text-gray-500">Real-time platform usage</p>
        </div>
        <div className="text-[10px] md:text-sm text-gray-400 bg-white px-3 py-1 rounded-full border border-gray-100">
          {loading ? 'Updating...' : `Updated: ${new Date().toLocaleTimeString()}`}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
        <DashboardChart
          data={messageChartData}
          title="Message Activity"
          dataKey="count"
          color="#3b82f6"
          type="bar"
        />
        <DashboardChart
          data={tokenChartData}
          title="Token Breakdown"
          dataKey="tokens"
          color="#8b5cf6"
          type="bar"
        />
      </div>
    </div>
  );
};

export default Dashboard;
