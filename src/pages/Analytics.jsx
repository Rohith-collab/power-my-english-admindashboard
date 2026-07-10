import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import StatCard from '../components/cards/StatCard';
import { 
  MdMessage, 
  MdToken, 
  MdMic, 
  MdSmartToy, 
  MdVolumeUp, 
  MdTrendingUp,
  MdBarChart,
  MdPieChart,
  MdPerson,
  MdPeople,
  MdCheckCircle,
  MdCancel,
  MdInput,
  MdOutput,
  MdTimer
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

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [topUsers, setTopUsers] = useState({ daily: [], monthly: [], total: [] });
  const [pieData, setPieData] = useState({ daily: [], monthly: [], total: [] });

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899']; // STT, Model, TTS

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const { data: users, error } = await supabase
          .from('users')
          .select('*');

        if (error) throw error;

        if (users) {
          const stats = users.reduce((acc, u) => {
            // User Status Counts
            acc.userTotal += 1;
            const status = u.status?.toLowerCase();
            if (status === 'active') acc.userActive += 1;
            else acc.userInactive += 1;

            // Global Messages
            acc.msgDaily += (u.total_daily_messages || 0);
            acc.msgMonthly += (u.total_monthly_messages || 0);
            acc.msgTotal += (u.total_messages || 0);

            // Global Tokens
            acc.tokDaily += (Number(u.total_daily_tokens) || 0);
            acc.tokMonthly += (Number(u.total_monthly_tokens) || 0);
            acc.tokTotal += (Number(u.total_tokens_used) || 0);

            // STT Service
            acc.sttMsgDaily += (Number(u.transcribe_count_daily) || 0);
            acc.sttMsgTotal += (Number(u.total_stt_count) || 0);
            acc.sttInTok += (Number(u.stt_input_tokens) || 0);
            acc.sttOutTok += (Number(u.stt_output_tokens) || 0);
            acc.sttTokDaily += (Number(u.daily_stt_tokens_used) || 0);
            acc.sttTokMonthly += (Number(u.monthly_stt_tokens_used) || 0);
            acc.sttTokTotal += (Number(u.total_stt_tokens_used) || 0);

            // Model Service
            acc.modMsgDaily += (u.total_daily_messages || 0);
            acc.modMsgMonthly += (u.total_monthly_messages || 0);
            acc.modMsgTotal += (u.total_messages || 0);
            acc.modInTok += (Number(u.model_input_tokens) || 0);
            acc.modOutTok += (Number(u.model_output_tokens) || 0);
            acc.modTokDaily += (Number(u.daily_model_tokens_used) || 0);
            acc.modTokMonthly += (Number(u.monthly_model_tokens_used) || 0);
            acc.modTokTotal += (Number(u.total_model_tokens_used) || 0);

            // TTS Service
            acc.ttsMsgDaily += (u.total_daily_voice_messages || 0);
            acc.ttsMsgMonthly += (u.total_monthly_voice_messages || 0);
            acc.ttsMsgTotal += (u.total_voice_messages || 0);
            acc.ttsInTok += (Number(u.tts_input_tokens) || 0);
            acc.ttsTokDaily += (Number(u.daily_tts_tokens_used) || 0);
            acc.ttsTokMonthly += (Number(u.monthly_tts_tokens_used) || 0);
            acc.ttsTokTotal += (Number(u.total_tts_tokens_used) || 0);
            acc.ttsDurTotal += (Number(u.total_voice_duration) || 0);

            return acc;
          }, {
            userTotal: 0, userActive: 0, userInactive: 0,
            msgDaily: 0, msgMonthly: 0, msgTotal: 0,
            tokDaily: 0, tokMonthly: 0, tokTotal: 0,
            sttMsgDaily: 0, sttMsgTotal: 0, sttInTok: 0, sttOutTok: 0, sttTokDaily: 0, sttTokMonthly: 0, sttTokTotal: 0,
            modMsgDaily: 0, modMsgMonthly: 0, modMsgTotal: 0, modInTok: 0, modOutTok: 0, modTokDaily: 0, modTokMonthly: 0, modTokTotal: 0,
            ttsMsgDaily: 0, ttsMsgMonthly: 0, ttsMsgTotal: 0, ttsInTok: 0, ttsTokDaily: 0, ttsTokMonthly: 0, ttsTokTotal: 0, ttsDurTotal: 0
          });

          setData(stats);

          // Top 10 Rankings
          setTopUsers({
            daily: [...users].sort((a, b) => (b.total_daily_tokens || 0) - (a.total_daily_tokens || 0)).slice(0, 10),
            monthly: [...users].sort((a, b) => (b.total_monthly_tokens || 0) - (a.total_monthly_tokens || 0)).slice(0, 10),
            total: [...users].sort((a, b) => (b.total_tokens_used || 0) - (a.total_tokens_used || 0)).slice(0, 10)
          });

          // Chart Data
          setPieData({
            daily: [
              { name: 'STT', value: stats.sttTokDaily },
              { name: 'Model', value: stats.modTokDaily },
              { name: 'TTS', value: stats.ttsTokDaily },
            ],
            monthly: [
              { name: 'STT', value: stats.sttTokMonthly },
              { name: 'Model', value: stats.modTokMonthly },
              { name: 'TTS', value: stats.ttsTokMonthly },
            ],
            total: [
              { name: 'STT', value: stats.sttTokTotal },
              { name: 'Model', value: stats.modTokTotal },
              { name: 'TTS', value: stats.ttsTokTotal },
            ]
          });
        }
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const format = (n) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return n.toLocaleString();
  };

  if (loading || !data) {
    return (
      <div className="p-6 flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const Section = ({ title, children }) => (
    <div className="mb-10">
      <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-5 px-1 border-l-4 border-blue-600 pl-3">
        {title}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">{children}</div>
    </div>
  );

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      <header className="mb-10">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Product Data Analytics</h1>
        <p className="text-sm text-gray-500 font-medium tracking-tight">Real-time database aggregated metrics</p>
      </header>

      {/* User Overview Section */}
      <Section title="User Base Status">
        <StatCard title="Total Users" value={format(data.userTotal)} icon={<MdPeople />} color="blue" />
        <StatCard title="Active Users" value={format(data.userActive)} icon={<MdCheckCircle />} color="green" />
        <StatCard title="Inactive Users" value={format(data.userInactive)} icon={<MdCancel />} color="red" />
      </Section>

      {/* Global Usage */}
      <Section title="Global Messages">
        <StatCard title="Daily Messages" value={format(data.msgDaily)} icon={<MdMessage />} color="blue" />
        <StatCard title="Monthly Messages" value={format(data.msgMonthly)} icon={<MdMessage />} color="blue" />
        <StatCard title="Total Messages" value={format(data.msgTotal)} icon={<MdMessage />} color="blue" />
      </Section>

      <Section title="Global Tokens">
        <StatCard title="Daily Tokens" value={format(data.tokDaily)} icon={<MdToken />} color="purple" />
        <StatCard title="Monthly Tokens" value={format(data.tokMonthly)} icon={<MdToken />} color="purple" />
        <StatCard title="Total Tokens" value={format(data.tokTotal)} icon={<MdToken />} color="purple" />
      </Section>

      {/* STT Service Breakdown */}
      <Section title="STT Service (Speech to Text)">
        <StatCard title="STT Daily Msg" value={format(data.sttMsgDaily)} icon={<MdMic />} color="orange" />
        <StatCard title="STT Total Msg" value={format(data.sttMsgTotal)} icon={<MdMic />} color="orange" />
        <StatCard title="STT Input Tokens" value={format(data.sttInTok)} icon={<MdInput />} color="orange" />
        <StatCard title="STT Output Tokens" value={format(data.sttOutTok)} icon={<MdOutput />} color="orange" />
        <StatCard title="STT Daily Tokens" value={format(data.sttTokDaily)} icon={<MdToken />} color="orange" />
        <StatCard title="STT Monthly Tokens" value={format(data.sttTokMonthly)} icon={<MdToken />} color="orange" />
        <StatCard title="STT Total Tokens" value={format(data.sttTokTotal)} icon={<MdToken />} color="orange" />
      </Section>

      {/* Model Service Breakdown */}
      <Section title="Model Service (LLM)">
        <StatCard title="Model Daily Msg" value={format(data.modMsgDaily)} icon={<MdSmartToy />} color="blue" />
        <StatCard title="Model Monthly Msg" value={format(data.modMsgMonthly)} icon={<MdSmartToy />} color="blue" />
        <StatCard title="Model Total Msg" value={format(data.modMsgTotal)} icon={<MdSmartToy />} color="blue" />
        <StatCard title="Model Input Tokens" value={format(data.modInTok)} icon={<MdInput />} color="blue" />
        <StatCard title="Model Output Tokens" value={format(data.modOutTok)} icon={<MdOutput />} color="blue" />
        <StatCard title="Model Daily Tokens" value={format(data.modTokDaily)} icon={<MdToken />} color="blue" />
        <StatCard title="Model Monthly Tokens" value={format(data.modTokMonthly)} icon={<MdToken />} color="blue" />
        <StatCard title="Model Total Tokens" value={format(data.modTokTotal)} icon={<MdToken />} color="blue" />
      </Section>

      {/* TTS Service Breakdown */}
      <Section title="TTS Service (Text to Speech)">
        <StatCard title="TTS Daily Msg" value={format(data.ttsMsgDaily)} icon={<MdVolumeUp />} color="pink" />
        <StatCard title="TTS Monthly Msg" value={format(data.ttsMsgMonthly)} icon={<MdVolumeUp />} color="pink" />
        <StatCard title="TTS Total Msg" value={format(data.ttsMsgTotal)} icon={<MdVolumeUp />} color="pink" />
        <StatCard title="TTS Input Tokens" value={format(data.ttsInTok)} icon={<MdInput />} color="pink" />
        <StatCard title="TTS Total Duration" value={`${data.ttsDurTotal.toFixed(1)}s`} icon={<MdTimer />} color="pink" />
        <StatCard title="TTS Daily Tokens" value={format(data.ttsTokDaily)} icon={<MdToken />} color="pink" />
        <StatCard title="TTS Monthly Tokens" value={format(data.ttsTokMonthly)} icon={<MdToken />} color="pink" />
        <StatCard title="TTS Total Tokens" value={format(data.ttsTokTotal)} icon={<MdToken />} color="pink" />
      </Section>

      {/* Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-sm font-black uppercase text-gray-800 mb-8 flex items-center gap-2 tracking-widest">
            <MdTrendingUp className="text-blue-600" /> Weekly Activity
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{name:'Mon',v:450},{name:'Tue',v:520},{name:'Wed',v:480},{name:'Thu',v:610},{name:'Fri',v:590},{name:'Sat',v:380},{name:'Sun',v:420}]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#9ca3af'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#9ca3af'}} />
                <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="v" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
          <h3 className="text-sm font-black uppercase text-gray-800 mb-8 flex items-center gap-2 tracking-widest self-start">
            <MdPieChart className="text-blue-600" /> Token Distribution (All-Time)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData.total} innerRadius={70} outerRadius={90} paddingAngle={5} dataKey="value">
                  {pieData.total.map((_, i) => <Cell key={i} fill={COLORS[i % 3]} />)}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Rankings */}
      <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6 mt-16 px-1 border-l-4 border-blue-600 pl-3">
        Top User Rankings
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {['Daily', 'Monthly', 'Total'].map((period) => (
          <div key={period} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-[10px] font-black text-blue-600 mb-6 uppercase tracking-widest border-b pb-4">
              Top 10 - {period}
            </h3>
            <div className="space-y-5">
              {topUsers[period.toLowerCase()].map((u, i) => (
                <div key={u.id} className="flex justify-between items-center text-xs">
                  <div className="flex gap-4 items-center min-w-0">
                    <span className="font-bold text-gray-300 w-4 text-center">{i+1}</span>
                    <div className="truncate">
                      <p className="font-bold text-gray-800 truncate">{u.name || 'Unknown'}</p>
                      <p className="text-[9px] text-gray-400 font-mono">{u.phone}</p>
                    </div>
                  </div>
                  <div className="text-right ml-2 shrink-0">
                    <p className="font-black text-blue-600">
                      {format(period==='Daily'?u.total_daily_tokens:period==='Monthly'?u.total_monthly_tokens:u.total_tokens_used)}
                    </p>
                    <p className="text-[8px] text-gray-400 font-bold uppercase tracking-tighter">Tokens</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Analytics;
