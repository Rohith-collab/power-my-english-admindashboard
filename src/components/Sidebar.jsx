import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  MdDashboard, 
  MdPeople, 
  MdAnalytics, 
  MdMic, 
  MdSmartToy, 
  MdVolumeUp, 
  MdAttachMoney, 
  MdSettings,
  MdClose
} from 'react-icons/md';

const Sidebar = ({ onClose }) => {
  const menuItems = [
    { icon: <MdDashboard />, label: 'Dashboard', path: '/' },
    { icon: <MdPeople />, label: 'Users', path: '/users' },
    { icon: <MdAnalytics />, label: 'Analytics', path: '/analytics' },
    { icon: <MdMic />, label: 'STT', path: '/stt' },
    { icon: <MdSmartToy />, label: 'AI', path: '/ai' },
    { icon: <MdVolumeUp />, label: 'TTS', path: '/tts' },
    { icon: <MdAttachMoney />, label: 'Costs', path: '/costs' },
    { icon: <MdSettings />, label: 'Settings', path: '/settings' },
  ];

  return (
    <aside className="w-64 bg-white shadow-xl lg:shadow-md flex flex-col h-screen sticky top-0 border-r border-gray-100">
      <div className="p-6 border-b flex items-center justify-between">
        <h2 className="text-xl font-bold text-blue-600">PowerMyEnglish</h2>
        <button 
          onClick={onClose}
          className="lg:hidden p-2 text-gray-400 hover:text-gray-600 rounded-lg"
        >
          <MdClose size={24} />
        </button>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-200 font-semibold' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-50 bg-gray-50/50">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
            AD
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-gray-800 truncate">Admin User</p>
            <p className="text-[10px] text-gray-500 truncate">admin@pme.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
