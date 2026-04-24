import React, { useState } from 'react';
import { Search, Bell, Moon, Sun } from 'lucide-react';

export default function Topbar({ title, onSearch }) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleDark = () => {
    document.documentElement.classList.toggle('dark');
    setDark(d => !d);
  };

  return (
    <header className="h-14 bg-white dark:bg-surface-900 border-b border-gray-100 dark:border-gray-800 flex items-center px-6 gap-4 sticky top-0 z-20">
      <h1 className="text-base font-semibold text-gray-800 dark:text-gray-100 mr-auto">{title}</h1>

      {onSearch && (
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search tasks..."
            className="input pl-9 py-2 w-52 text-sm"
          />
        </div>
      )}

      <button className="btn-ghost p-2 relative" aria-label="Notifications">
        <Bell size={17} />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
      </button>

      <button onClick={toggleDark} className="btn-ghost p-2" aria-label="Toggle dark mode">
        {dark ? <Sun size={17} /> : <Moon size={17} />}
      </button>
    </header>
  );
}
