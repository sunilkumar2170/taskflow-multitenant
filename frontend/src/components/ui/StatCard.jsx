import React from 'react';

export default function StatCard({ label, value, change, icon: Icon, iconBg }) {
  return (
    <div className="card p-5 hover:shadow-card-hover transition-all duration-200">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value ?? 0}</p>
          {change && (
            <p className="text-xs mt-1 text-gray-400">{change}</p>
          )}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg || 'bg-primary-50 dark:bg-primary-900/30'}`}>
            <Icon size={18} className={iconBg ? 'text-white' : 'text-primary-600 dark:text-primary-400'} />
          </div>
        )}
      </div>
    </div>
  );
}
