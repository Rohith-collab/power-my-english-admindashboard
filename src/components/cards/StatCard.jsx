import React from 'react';

const StatCard = ({ title, value, icon, trend, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
  };

  return (
    <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-3 md:gap-4">
      <div className={`p-3 md:p-4 rounded-lg ${colorClasses[color] || colorClasses.blue}`}>
        <span className="text-xl md:text-2xl">{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-[10px] md:text-sm text-gray-500 font-bold uppercase tracking-tight truncate">{title}</p>
        <h3 className="text-lg md:text-2xl font-black text-gray-800 truncate">{value}</h3>
        {trend && (
          <p className={`text-[10px] mt-0.5 ${trend.startsWith('+') ? 'text-green-500' : 'text-red-500'} font-medium`}>
            {trend} <span className="text-gray-400 font-normal">vs last month</span>
          </p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
