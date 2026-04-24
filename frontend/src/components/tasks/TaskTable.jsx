import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../ui/Badge';
import Avatar from '../ui/Avatar';
import { useDeleteTask } from '../../hooks/useTasks';
import { TaskRowSkeleton } from '../ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';

export default function TaskTable({ tasks, isLoading, onEdit }) {
  const deleteTask = useDeleteTask();
  const { user } = useAuth();
  const [deleting, setDeleting] = useState(null);

  // Admin can modify any task, member can only modify their own
  const canModify = (task) => {
    if (user?.role === 'admin') return true;
    return task.created_by === user?.id;
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    setDeleting(id);
    try {
      await deleteTask.mutateAsync(id);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800">
              {['Task', 'Status', 'Priority', 'Assignee', 'Due Date', 'Created', ''].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => <TaskRowSkeleton key={i} />)
            ) : !tasks?.length ? (
              <tr>
                <td colSpan={7} className="text-center py-14 text-gray-400 dark:text-gray-600">
                  <div className="flex flex-col items-center gap-2">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 12h6M12 9v6" />
                    </svg>
                    <p className="font-medium text-sm">No tasks yet</p>
                    <p className="text-xs">Click &quot;+ New Task&quot; to get started</p>
                  </div>
                </td>
              </tr>
            ) : tasks.map((task) => (
              <tr
                key={task.id}
                className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors group"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900 dark:text-gray-100 leading-tight">{task.title}</p>
                  {task.description && (
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{task.description}</p>
                  )}
                </td>
                <td className="px-4 py-3"><StatusBadge status={task.status} /></td>
                <td className="px-4 py-3"><PriorityBadge priority={task.priority} /></td>
                <td className="px-4 py-3">
                  {task.assignee ? (
                    <div className="flex items-center gap-1.5">
                      <Avatar name={task.assignee.name} size="xs" />
                      <span className="text-xs text-gray-600 dark:text-gray-400">{task.assignee.name}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-300 dark:text-gray-600">Unassigned</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                  {task.due_date ? format(new Date(task.due_date + 'T00:00:00'), 'MMM d') : '—'}
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">
                  {format(new Date(task.createdAt), 'MMM d, yyyy')}
                </td>
                <td className="px-4 py-3">
                  {canModify(task) && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEdit(task)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors"
                        title="Edit task"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        disabled={deleting === task.id}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-500 hover:text-red-500 transition-colors"
                        title="Delete task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
