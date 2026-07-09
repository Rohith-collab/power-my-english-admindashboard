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
  MdSettings 
} from 'react-icons/md';

const Sidebar = () => {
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
    <aside className="w-64 bg-white shadow-md flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b">
        <h2 className="text-xl font-bold text-blue-600">PowerMyEnglish</h2>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-blue-50 text-blue-600 font-semibold' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
