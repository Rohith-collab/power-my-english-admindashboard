import React, { useState } from 'react';
import { MdSave, MdRefresh, MdSecurity, MdNotifications, MdPayment } from 'react-icons/md';

const Settings = () => {
  const [settings, setSettings] = useState({
    dailyLimit: 100,
    monthlyLimit: 2500,
    gpt4Price: 0.03,
    whisperPrice: 0.006,
    ttsPrice: 0.015,
    systemPrompt: "You are a helpful English teacher...",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">System Settings</h1>

      <div className="space-y-6">
        {/* Usage Limits */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MdSecurity className="text-blue-600" /> Usage Limits
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default Daily Message Limit</label>
              <input 
                type="number" 
                name="dailyLimit"
                value={settings.dailyLimit}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default Monthly Token Limit</label>
              <input 
                type="number" 
                name="monthlyLimit"
                value={settings.monthlyLimit}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
          </div>
        </div>

        {/* Pricing Configuration */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MdPayment className="text-green-600" /> Pricing Configuration (per 1k tokens/min)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">LLM (GPT-4)</label>
              <input 
                type="number" 
                step="0.001"
                name="gpt4Price"
                value={settings.gpt4Price}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">STT (Whisper)</label>
              <input 
                type="number" 
                step="0.001"
                name="whisperPrice"
                value={settings.whisperPrice}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div className="sm:col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">TTS (Voice)</label>
              <input 
                type="number" 
                step="0.001"
                name="ttsPrice"
                value={settings.ttsPrice}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
          </div>
        </div>

        {/* AI Behavior */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MdNotifications className="text-purple-600" /> Global System Prompt
          </h3>
          <textarea 
            name="systemPrompt"
            value={settings.systemPrompt}
            onChange={handleInputChange}
            rows="4"
            className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
          ></textarea>
        </div>

        <div className="flex flex-col sm:flex-row justify-end gap-3 pb-6">
          <button className="flex items-center justify-center gap-2 px-6 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 font-medium transition-colors text-gray-600 w-full sm:w-auto">
            <MdRefresh /> Reset Defaults
          </button>
          <button className="flex items-center justify-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors w-full sm:w-auto">
            <MdSave /> Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
