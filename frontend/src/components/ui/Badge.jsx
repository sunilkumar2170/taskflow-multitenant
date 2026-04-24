import React from 'react';

const statusStyles = {
  'todo':        'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  'in-progress': 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  'reviewing':   'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
  'done':        'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400',
};

const statusLabels = {
  'todo': 'To Do', 'in-progress': 'In Progress', 'reviewing': 'Reviewing', 'done': 'Done',
};

const priorityStyles = {
  'low':    'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
  'medium': 'bg-orange-50 text-orange-500 dark:bg-orange-900/30 dark:text-orange-400',
  'high':   'bg-red-50 text-red-500 dark:bg-red-900/30 dark:text-red-400',
};

export function StatusBadge({ status }) {
  return (
    <span className={`badge ${statusStyles[status] || statusStyles['todo']}`}>
      {statusLabels[status] || status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge ${priorityStyles[priority] || priorityStyles['medium']}`}>
      {priority ? priority.charAt(0).toUpperCase() + priority.slice(1) : 'Medium'}
    </span>
  );
}

export function RoleBadge({ role }) {
  const isAdmin = role === 'admin';
  return (
    <span className={`badge ${isAdmin ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
      {isAdmin ? 'Admin' : 'Member'}
    </span>
  );
}
