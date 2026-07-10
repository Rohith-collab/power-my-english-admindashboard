import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import { 
  MdAttachMoney, 
  MdMic, 
  MdSmartToy, 
  MdVolumeUp, 
  MdCalculate,
  MdFormatListBulleted,
  MdInput,
  MdOutput,
  MdTimer
} from 'react-icons/md';

const Costs = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [totals, setTotals] = useState(null);

  // Pricing constants per 1,000,000 tokens
  const STT_IN_RATE = 1.25;
  const STT_OUT_RATE = 5.00;
  const MOD_IN_RATE = 0.15;
  const MOD_OUT_RATE = 0.60;
  const TTS_IN_RATE = 0.60;
  const TTS_OUT_RATE = 12.00;
  const TTS_RATIO = 21.88; // tokens per second

  const calculateUserCosts = (u) => {
    const sttInCost = (Number(u.stt_input_tokens || 0) / 1000000) * STT_IN_RATE;
    const sttOutCost = (Number(u.stt_output_tokens || 0) / 1000000) * STT_OUT_RATE;
    const sttTotal = sttInCost + sttOutCost;

    const modInCost = (Number(u.model_input_tokens || 0) / 1000000) * MOD_IN_RATE;
    const modOutCost = (Number(u.model_output_tokens || 0) / 1000000) * MOD_OUT_RATE;
    const modTotal = modInCost + modOutCost;

    const ttsEstOutTokens = (Number(u.total_voice_duration || 0)) * TTS_RATIO;
    const ttsInCost = (Number(u.tts_input_tokens || 0) / 1000000) * TTS_IN_RATE;
    const ttsOutCost = (ttsEstOutTokens / 1000000) * TTS_OUT_RATE;
    const ttsTotal = ttsInCost + ttsOutCost;

    return {
      stt: { in: u.stt_input_tokens, out: u.stt_output_tokens, inCost: sttInCost, outCost: sttOutCost, total: sttTotal },
      model: { in: u.model_input_tokens, out: u.model_output_tokens, inCost: modInCost, outCost: modOutCost, total: modTotal },
      tts: { in: u.tts_input_tokens, dur: u.total_voice_duration, estOut: ttsEstOutTokens, inCost: ttsInCost, outCost: ttsOutCost, total: ttsTotal },
      grandTotal: sttTotal + modTotal + ttsTotal
    };
  };

  useEffect(() => {
    const fetchCosts = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('users')
          .select('id, name, phone, stt_input_tokens, stt_output_tokens, model_input_tokens, model_output_tokens, tts_input_tokens, total_voice_duration');

        if (error) throw error;

        if (data) {
          const processedUsers = data.map(u => ({
            ...u,
            costs: calculateUserCosts(u)
          }));
          setUsers(processedUsers);

          // Calculate Global Totals
          const global = processedUsers.reduce((acc, u) => {
            acc.sttIn += Number(u.stt_input_tokens || 0);
            acc.sttOut += Number(u.stt_output_tokens || 0);
            acc.modIn += Number(u.model_input_tokens || 0);
            acc.modOut += Number(u.model_output_tokens || 0);
            acc.ttsIn += Number(u.tts_input_tokens || 0);
            acc.duration += Number(u.total_voice_duration || 0);
            return acc;
          }, { sttIn: 0, sttOut: 0, modIn: 0, modOut: 0, ttsIn: 0, duration: 0 });

          const sttInCost = (global.sttIn / 1000000) * STT_IN_RATE;
          const sttOutCost = (global.sttOut / 1000000) * STT_OUT_RATE;
          const modInCost = (global.modIn / 1000000) * MOD_IN_RATE;
          const modOutCost = (global.modOut / 1000000) * MOD_OUT_RATE;
          const ttsEstOut = global.duration * TTS_RATIO;
          const ttsInCost = (global.ttsIn / 1000000) * TTS_IN_RATE;
          const ttsOutCost = (ttsEstOut / 1000000) * TTS_OUT_RATE;

          setTotals({
            stt: { in: global.sttIn, out: global.sttOut, inCost: sttInCost, outCost: sttOutCost, total: sttInCost + sttOutCost },
            model: { in: global.modIn, out: global.modOut, inCost: modInCost, outCost: modOutCost, total: modInCost + modOutCost },
            tts: { in: global.ttsIn, estOut: ttsEstOut, dur: global.duration, inCost: ttsInCost, outCost: ttsOutCost, total: ttsInCost + ttsOutCost },
            grandTotal: (sttInCost + sttOutCost) + (modInCost + modOutCost) + (ttsInCost + ttsOutCost)
          });
        }
      } catch (err) {
        console.error('Error fetching costs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCosts();
  }, []);

  const fCost = (val) => val.toFixed(6);

  if (loading || !totals) {
    return (
      <div className="p-6 flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">AI Cost Calculator</h1>
        <p className="text-sm text-gray-500 font-medium tracking-tight">Financial breakdown based on token consumption and duration</p>
      </div>

      {/* Calculator Results - Strictly following user's requested output format */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {/* STT Section */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-blue-100 pb-3 mb-2">
            <div className="flex items-center gap-2 text-blue-600">
              <MdMic size={24} />
              <h3 className="font-black uppercase tracking-widest text-sm">STT</h3>
            </div>
            <span className="text-[9px] font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded">gpt-4o-mini-transcribe</span>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center"><span className="text-gray-500 font-bold uppercase tracking-tighter">Input Tokens</span><span className="font-black text-gray-800">{totals.stt.in.toLocaleString()}</span></div>
            <div className="flex justify-between items-center"><span className="text-gray-500 font-bold uppercase tracking-tighter">Output Tokens</span><span className="font-black text-gray-800">{totals.stt.out.toLocaleString()}</span></div>
            <div className="flex justify-between items-center pt-2 text-blue-600"><span className="font-bold uppercase tracking-tighter">Input Cost</span><span className="font-black">${fCost(totals.stt.inCost)}</span></div>
            <div className="flex justify-between items-center text-blue-600"><span className="font-bold uppercase tracking-tighter">Output Cost</span><span className="font-black">${fCost(totals.stt.outCost)}</span></div>
            <div className="flex justify-between items-center pt-3 border-t text-sm font-black text-gray-900">
              <span className="uppercase tracking-widest">Total Cost</span>
              <span>${fCost(totals.stt.total)}</span>
            </div>
          </div>
        </div>

        {/* MODEL Section */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-purple-100 pb-3 mb-2">
            <div className="flex items-center gap-2 text-purple-600">
              <MdSmartToy size={24} />
              <h3 className="font-black uppercase tracking-widest text-sm">MODEL</h3>
            </div>
            <span className="text-[9px] font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded">gpt-4o-mini</span>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center"><span className="text-gray-500 font-bold uppercase tracking-tighter">Input Tokens</span><span className="font-black text-gray-800">{totals.model.in.toLocaleString()}</span></div>
            <div className="flex justify-between items-center"><span className="text-gray-500 font-bold uppercase tracking-tighter">Output Tokens</span><span className="font-black text-gray-800">{totals.model.out.toLocaleString()}</span></div>
            <div className="flex justify-between items-center pt-2 text-purple-600"><span className="font-bold uppercase tracking-tighter">Input Cost</span><span className="font-black">${fCost(totals.model.inCost)}</span></div>
            <div className="flex justify-between items-center text-purple-600"><span className="font-bold uppercase tracking-tighter">Output Cost</span><span className="font-black">${fCost(totals.model.outCost)}</span></div>
            <div className="flex justify-between items-center pt-3 border-t text-sm font-black text-gray-900">
              <span className="uppercase tracking-widest">Total Cost</span>
              <span>${fCost(totals.model.total)}</span>
            </div>
          </div>
        </div>

        {/* TTS Section */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-orange-100 pb-3 mb-2">
            <div className="flex items-center gap-2 text-orange-600">
              <MdVolumeUp size={24} />
              <h3 className="font-black uppercase tracking-widest text-sm">TTS</h3>
            </div>
            <span className="text-[9px] font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded">gpt-4o-mini-tts</span>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center"><span className="text-gray-500 font-bold uppercase tracking-tighter">Input Tokens</span><span className="font-black text-gray-800">{totals.tts.in.toLocaleString()}</span></div>
            <div className="flex justify-between items-center"><span className="text-gray-500 font-bold uppercase tracking-tighter">Est. Output Tokens</span><span className="font-black text-gray-800">{Math.round(totals.tts.estOutput).toLocaleString()}</span></div>
            <div className="flex justify-between items-center"><span className="text-gray-500 font-bold uppercase tracking-tighter">Duration</span><span className="font-black text-gray-800">{totals.tts.dur.toFixed(2)}s</span></div>
            <div className="flex justify-between items-center pt-2 text-orange-600"><span className="font-bold uppercase tracking-tighter">Input Cost</span><span className="font-black">${fCost(totals.tts.inCost)}</span></div>
            <div className="flex justify-between items-center text-orange-600"><span className="font-bold uppercase tracking-tighter">Output Cost</span><span className="font-black">${fCost(totals.tts.outCost)}</span></div>
            <div className="flex justify-between items-center pt-3 border-t text-sm font-black text-gray-900">
              <span className="uppercase tracking-widest">Total Cost</span>
              <span>${fCost(totals.tts.total)}</span>
            </div>
          </div>
        </div>

        {/* GRAND TOTAL Section */}
        <div className="bg-gray-900 p-6 rounded-2xl shadow-xl text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-red-500 border-b border-gray-700 pb-3 mb-4">
              <MdCalculate size={24} />
              <h3 className="font-black uppercase tracking-widest text-sm">GRAND TOTAL</h3>
            </div>
            <div className="space-y-3 text-[10px] font-bold uppercase tracking-widest">
              <div className="flex justify-between text-gray-400"><span>STT Cost</span><span className="text-white">${fCost(totals.stt.total)}</span></div>
              <div className="flex justify-between text-gray-400"><span>Model Cost</span><span className="text-white">${fCost(totals.model.total)}</span></div>
              <div className="flex justify-between text-gray-400"><span>TTS Cost</span><span className="text-white">${fCost(totals.tts.total)}</span></div>
            </div>
          </div>
          <div className="pt-6 mt-6 border-t border-gray-800 text-center">
            <span className="text-[9px] font-black text-gray-500 uppercase block mb-1">Overall Cost</span>
            <div className="text-4xl font-black text-red-500 tracking-tighter leading-none mb-1">${fCost(totals.grandTotal)}</div>
            <span className="text-[10px] text-gray-500 font-black tracking-widest">USD</span>
          </div>
        </div>
      </div>

      {/* Usage Listing Section */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white rounded-lg shadow-sm text-gray-400">
               <MdFormatListBulleted />
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm text-gray-700">Detailed User Consumption List</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-200">
                <th className="px-6 py-4 font-black uppercase text-gray-400 tracking-widest">User Details</th>
                <th className="px-6 py-4 font-black uppercase text-gray-400 tracking-widest">STT Consumption</th>
                <th className="px-6 py-4 font-black uppercase text-gray-400 tracking-widest">Model Consumption</th>
                <th className="px-6 py-4 font-black uppercase text-gray-400 tracking-widest">TTS Consumption</th>
                <th className="px-6 py-4 font-black uppercase text-gray-500 tracking-widest text-right">Total USD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-blue-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-black text-gray-800 group-hover:text-blue-600 transition-colors">{u.name}</div>
                    <div className="text-[10px] text-gray-400 font-mono mt-0.5">{u.phone}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5"><MdInput className="text-gray-300" size={10} /> <span className="text-gray-500 font-bold">{u.stt_input_tokens?.toLocaleString()}</span></div>
                      <div className="flex items-center gap-1.5"><MdOutput className="text-gray-300" size={10} /> <span className="text-gray-500 font-bold">{u.stt_output_tokens?.toLocaleString()}</span></div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5"><MdInput className="text-gray-300" size={10} /> <span className="text-gray-500 font-bold">{u.model_input_tokens?.toLocaleString()}</span></div>
                      <div className="flex items-center gap-1.5"><MdOutput className="text-gray-300" size={10} /> <span className="text-gray-500 font-bold">{u.model_output_tokens?.toLocaleString()}</span></div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5"><MdInput className="text-gray-300" size={10} /> <span className="text-gray-500 font-bold">{u.tts_input_tokens?.toLocaleString()}</span></div>
                      <div className="flex items-center gap-1.5"><MdTimer className="text-gray-300" size={10} /> <span className="text-gray-500 font-bold">{u.total_voice_duration?.toFixed(1)}s</span></div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="font-black text-gray-900 tracking-tighter bg-gray-50 px-3 py-1 rounded-lg border inline-block border-gray-200">${fCost(u.costs.grandTotal)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Costs;
