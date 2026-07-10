import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import StatCard from '../components/cards/StatCard';
import { 
  MdSmartToy, 
  MdToken, 
  MdBarChart, 
  MdPieChart, 
  MdInput, 
  MdOutput, 
  MdMessage,
  MdPeople,
  MdCheckCircle,
  MdCancel
} from 'react-icons/md';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const AI = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchAIData = async () => {
      try {
        setLoading(true);
        const { data: users, error } = await supabase.from('users').select('*');
        if (error) throw error;

        if (users) {
          const stats = users.reduce((acc, u) => {
            // User status
            acc.userTotal += 1;
            if (u.status?.toLowerCase() === 'active') acc.userActive += 1;
            else acc.userInactive += 1;

            // AI Stats
            acc.dailyMsg += (Number(u.total_daily_messages) || 0);
            acc.monthlyMsg += (Number(u.total_monthly_messages) || 0);
            acc.totalMsg += (Number(u.total_messages) || 0);
            acc.inTok += (Number(u.model_input_tokens) || 0);
            acc.outTok += (Number(u.model_output_tokens) || 0);
            acc.dailyTok += (Number(u.daily_model_tokens_used) || 0);
            acc.monthlyTok += (Number(u.monthly_model_tokens_used) || 0);
            acc.totalTok += (Number(u.total_model_tokens_used) || 0);
            return acc;
          }, {
            userTotal: 0, userActive: 0, userInactive: 0,
            dailyMsg: 0, monthlyMsg: 0, totalMsg: 0, inTok: 0, outTok: 0, dailyTok: 0, monthlyTok: 0, totalTok: 0
          });
          setData(stats);
        }
      } catch (err) {
        console.error('Error fetching AI data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAIData();
  }, []);

  const format = (n) => n >= 1000000 ? (n/1000000).toFixed(1)+'M' : n >= 1000 ? (n/1000).toFixed(1)+'k' : n.toLocaleString();

  if (loading || !data) return <div className="p-6 flex justify-center items-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  const pieData = [
    { name: 'Input Tokens', value: data.inTok },
    { name: 'Output Tokens', value: data.outTok }
  ];
  const COLORS = ['#8b5cf6', '#6366f1'];

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      <header className="mb-10">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase">AI Model Analytics</h1>
        <p className="text-sm text-gray-500 font-medium tracking-tight">LLM performance and token utilization metrics</p>
      </header>

      {/* User Status Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        <StatCard title="Total Users" value={format(data.userTotal)} icon={<MdPeople />} color="blue" />
        <StatCard title="Active Users" value={format(data.userActive)} icon={<MdCheckCircle />} color="green" />
        <StatCard title="Inactive Users" value={format(data.userInactive)} icon={<MdCancel />} color="red" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard title="Daily AI Messages" value={format(data.dailyMsg)} icon={<MdMessage />} color="purple" />
        <StatCard title="Monthly AI Messages" value={format(data.monthlyMsg)} icon={<MdMessage />} color="purple" />
        <StatCard title="Total AI Messages" value={format(data.totalMsg)} icon={<MdMessage />} color="purple" />
        <StatCard title="Total AI Tokens" value={format(data.totalTok)} icon={<MdToken />} color="purple" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard title="Input Tokens" value={format(data.inTok)} icon={<MdInput />} color="blue" />
        <StatCard title="Output Tokens" value={format(data.outTok)} icon={<MdOutput />} color="blue" />
        <StatCard title="Daily AI Tokens" value={format(data.dailyTok)} icon={<MdToken />} color="indigo" />
        <StatCard title="Monthly AI Tokens" value={format(data.monthlyTok)} icon={<MdToken />} color="indigo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-sm font-black uppercase text-gray-800 mb-8 flex items-center gap-2 tracking-widest"><MdBarChart className="text-purple-600" /> AI Usage History</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{name: 'Daily', v: data.dailyTok}, {name: 'Monthly', v: data.monthlyTok}, {name: 'Total', v: data.totalTok}]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#f9fafb'}} />
                <Bar dataKey="v" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
          <h3 className="text-sm font-black uppercase text-gray-800 mb-8 flex items-center gap-2 tracking-widest self-start"><MdPieChart className="text-purple-600" /> AI Token Split</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={70} outerRadius={90} paddingAngle={5} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AI;
