import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { 
  MdArrowBack, 
  MdPerson, 
  MdInsights, 
  MdLanguage, 
  MdTimer,
  MdMessage,
  MdMic,
  MdSmartToy,
  MdVolumeUp,
  MdCalendarToday,
  MdUpdate,
  MdChat
} from 'react-icons/md';
import StatCard from '../components/cards/StatCard';
import DashboardChart from '../components/charts/DashboardChart';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', id)
          .single();

        if (userError) throw userError;
        setUser(userData);

        if (userData?.phone) {
          const { data: convData, error: convError } = await supabase
            .from('conversation_history')
            .select('*')
            .eq('phone', userData.phone)
            .order('created_at', { ascending: false })
            .limit(6);

          if (convError) throw convError;
          setConversations(convData || []);
        }

      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchUser();
  }, [id]);

  const usageData = [
    { name: 'Daily', tokens: user?.total_daily_tokens || 0, messages: user?.total_daily_messages || 0 },
    { name: 'Monthly', tokens: user?.total_monthly_tokens || 0, messages: user?.total_monthly_messages || 0 },
    { name: 'Total', tokens: user?.total_tokens_used || 0, messages: user?.total_messages || 0 },
  ];

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-4 md:p-6">
        <button
          onClick={() => navigate('/users')}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition-colors font-medium text-sm"
        >
          <MdArrowBack /> Back to Users
        </button>
        <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-200 text-sm">
          Error: {error || 'User not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <button
        onClick={() => navigate('/users')}
        className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition-colors font-medium text-sm"
      >
        <MdArrowBack /> Back to Users
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 md:w-24 md:h-24 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-4 border border-blue-100 shadow-inner">
                <MdPerson size={40} className="md:hidden" />
                <MdPerson size={48} className="hidden md:block" />
              </div>
              <h2 className="text-xl font-bold text-gray-800">{user.name}</h2>
              <p className="text-sm text-gray-500 mb-4 font-mono">{user.phone}</p>
              <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                user.status?.toLowerCase() === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {user.status}
              </span>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex justify-between text-sm items-center">
                <span className="text-gray-500 font-medium">Plan</span>
                <span className="font-bold text-gray-800 bg-gray-50 px-2 py-0.5 rounded border">{user.plan}</span>
              </div>
              <div className="flex justify-between text-sm items-center">
                <span className="text-gray-500 font-medium">Language</span>
                <div className="flex items-center gap-1 font-semibold text-gray-800 uppercase">
                   <MdLanguage className="text-blue-500" /> {user.preferred_language || 'en'}
                </div>
              </div>
              <div className="flex justify-between text-sm border-t pt-2 mt-2">
                <div className="flex items-center gap-1 text-gray-400 font-medium"><MdCalendarToday size={14}/> Joined</div>
                <span className="font-semibold text-gray-700">
                  {dayjs(user.joined_on).format('MMM DD, YYYY')}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <div className="flex items-center gap-1 text-gray-400 font-medium"><MdUpdate size={14}/> Expiry</div>
                <span className="font-semibold text-gray-800">
                  {user.expiry_on ? dayjs(user.expiry_on).format('MMM DD, YYYY') : 'N/A'}
                </span>
              </div>
            </div>

            <div className="mt-8">
              <button className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-md shadow-blue-200">
                Edit User Details
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <MdInsights className="text-purple-600" /> Usage Limits
            </h3>
            <div className="space-y-6">
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex justify-between mb-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Daily Token Usage</span>
                  <span className="text-[10px] font-bold text-blue-600">
                    {Math.round((user.total_daily_tokens / (user.daily_limit || 1)) * 100)}%
                  </span>
                </div>
                <div className="text-sm font-bold text-gray-800 mb-2">
                  {user.total_daily_tokens?.toLocaleString()} <span className="text-gray-400 font-normal text-xs">/ {user.daily_limit?.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-blue-600 h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (user.total_daily_tokens / (user.daily_limit || 1)) * 100)}%` }}></div>
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex justify-between mb-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Monthly Token Usage</span>
                  <span className="text-[10px] font-bold text-purple-600">
                    {Math.round((user.total_monthly_tokens / (user.monthly_limit || 1)) * 100)}%
                  </span>
                </div>
                <div className="text-sm font-bold text-gray-800 mb-2">
                  {user.total_monthly_tokens?.toLocaleString()} <span className="text-gray-400 font-normal text-xs">/ {user.monthly_limit?.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-purple-600 h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (user.total_monthly_tokens / (user.monthly_limit || 1)) * 100)}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Usage Stats & Conversations */}
        <div className="lg:col-span-2 space-y-6 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard title="Total Messages" value={user.total_messages} icon={<MdMessage />} color="blue" />
            <StatCard title="Total Tokens" value={user.total_tokens_used?.toLocaleString()} icon={<MdInsights />} color="purple" />
            <StatCard title="Voice Duration" value={`${user.total_voice_duration}s`} icon={<MdTimer />} color="green" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
             <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
               <div className="p-3 bg-orange-50 text-orange-600 rounded-lg"><MdMic size={24} /></div>
               <div>
                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">STT Tokens</div>
                 <div className="text-lg font-bold text-gray-800">{user.total_stt_tokens_used?.toLocaleString()}</div>
               </div>
             </div>
             <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
               <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><MdSmartToy size={24} /></div>
               <div>
                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Model Tokens</div>
                 <div className="text-lg font-bold text-gray-800">{user.total_model_tokens_used?.toLocaleString()}</div>
               </div>
             </div>
             <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
               <div className="p-3 bg-pink-50 text-pink-600 rounded-lg"><MdVolumeUp size={24} /></div>
               <div>
                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">TTS Tokens</div>
                 <div className="text-lg font-bold text-gray-800">{user.total_tts_tokens_used?.toLocaleString()}</div>
               </div>
             </div>
          </div>

          {/* Recent Conversations */}
          <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <MdChat className="text-blue-500" /> Recent History
            </h3>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {conversations.length > 0 ? (
                conversations.map((chat) => (
                  <div
                    key={chat.id}
                    className={`p-3 md:p-4 rounded-2xl border ${
                      chat.role === 'assistant'
                        ? 'bg-blue-50/50 border-blue-100 ml-4 md:ml-12'
                        : 'bg-gray-50 border-gray-100 mr-4 md:mr-12'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className={`text-[10px] font-black uppercase tracking-widest ${chat.role === 'assistant' ? 'text-blue-600' : 'text-gray-400'}`}>
                        {chat.role}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium italic">
                        {dayjs(chat.created_at).fromNow()}
                      </span>
                    </div>
                    <p className="text-xs md:text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {chat.message}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 text-gray-400 italic text-sm border-2 border-dashed border-gray-50 rounded-xl">
                  No conversation history found.
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4">Memory Summary</h3>
            <div className="p-4 bg-blue-50/20 rounded-xl text-xs md:text-sm text-gray-600 italic border border-blue-50 leading-relaxed whitespace-pre-wrap">
              {user.memory_summary || "No memory summary available."}
            </div>
          </div>

          <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 tracking-tight">Usage Snapshot</h3>
            <div className="h-64 md:h-72">
               <DashboardChart
                data={usageData}
                title="Token Usage Breakdown"
                dataKey="tokens"
                color="#8b5cf6"
                type="bar"
              />
            </div>
          </div>

          <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100">
             <h3 className="font-bold text-gray-800 mb-4 tracking-tight">Additional Statistics</h3>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
               <div className="p-3 border rounded-lg bg-gray-50/50 border-gray-100">
                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mb-1">STT Count</div>
                 <div className="text-lg md:text-xl font-black text-gray-800 tracking-tight">{user.total_stt_count || 0}</div>
               </div>
               <div className="p-3 border rounded-lg bg-gray-50/50 border-gray-100">
                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mb-1">Voice Msgs</div>
                 <div className="text-lg md:text-xl font-black text-gray-800 tracking-tight">{user.total_voice_messages || 0}</div>
               </div>
               <div className="p-3 border rounded-lg bg-gray-50/50 border-gray-100">
                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mb-1">Daily STT</div>
                 <div className="text-lg md:text-xl font-black text-gray-800 tracking-tight">{user.daily_stt_tokens_used?.toLocaleString() || 0}</div>
               </div>
               <div className="p-3 border rounded-lg bg-gray-50/50 border-gray-100">
                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mb-1">Daily Model</div>
                 <div className="text-lg md:text-xl font-black text-gray-800 tracking-tight">{user.daily_model_tokens_used?.toLocaleString() || 0}</div>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetails;
