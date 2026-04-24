import React from 'react';
import { CheckCircle2, AlertTriangle, BarChart3, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTaskStats, useTasks } from '../hooks/useTasks';
import Topbar from '../components/layout/Topbar';
import StatCard from '../components/ui/StatCard';
import { StatusBadge } from '../components/ui/Badge';
import { StatCardSkeleton } from '../components/ui/Skeleton';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { user, organization } = useAuth();
  const { data: stats, isLoading: statsLoading } = useTaskStats();
  const { data: tasksData, isLoading: tasksLoading } = useTasks({ limit: 5 });
  const navigate = useNavigate();

  const recent = tasksData?.tasks?.slice(0, 5) || [];

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Dashboard" />
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Here&apos;s what&apos;s happening in{' '}
              <span className="font-medium text-gray-700 dark:text-gray-300">{organization?.name}</span> today.
            </p>
          </div>
          <button onClick={() => navigate('/tasks')} className="btn-primary">
            <Plus size={16} /> New Task
          </button>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {statsLoading ? (
            Array.from({ length: 3 }).map((_, i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <StatCard label="Total Tasks"    value={stats?.total}       change="+12% from last week" icon={BarChart3} />
              <StatCard label="Completed"      value={stats?.completed}   change="+5% completion rate" icon={CheckCircle2} iconBg="bg-green-500" />
              <StatCard label="High Priority"  value={stats?.highPriority} change={`${stats?.pending ?? 0} pending`} icon={AlertTriangle} iconBg="bg-red-500" />
            </>
          )}
        </div>

        {/* Bottom grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Recent tasks table */}
          <div className="lg:col-span-2 card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Recent Tasks</h3>
              <button onClick={() => navigate('/tasks')} className="text-xs text-primary-600 dark:text-primary-400 font-medium hover:underline">
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-50 dark:border-gray-800">
                    <th className="text-left px-5 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">Task</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">Due</th>
                  </tr>
                </thead>
                <tbody>
                  {tasksLoading ? (
                    <tr><td colSpan={3} className="px-5 py-8 text-center text-gray-400 text-xs">Loading...</td></tr>
                  ) : !recent.length ? (
                    <tr><td colSpan={3} className="px-5 py-8 text-center text-gray-400 text-xs">No tasks yet. Create one!</td></tr>
                  ) : recent.map(task => (
                    <tr
                      key={task.id}
                      onClick={() => navigate('/tasks')}
                      className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/20 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3 font-medium text-gray-800 dark:text-gray-200 truncate max-w-xs">{task.title}</td>
                      <td className="px-4 py-3"><StatusBadge status={task.status} /></td>
                      <td className="px-4 py-3 text-xs text-gray-400">
                        {task.due_date ? format(new Date(task.due_date + 'T00:00:00'), 'MMM d') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Breakdown chart */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-4">Task Breakdown</h3>
            {statsLoading ? (
              <div className="space-y-3">
                {[1,2,3,4].map(i => <div key={i} className="animate-pulse h-8 bg-gray-100 dark:bg-gray-800 rounded-lg" />)}
              </div>
            ) : (
              <div className="space-y-4">
                {[
                  { label: 'Completed',   value: stats?.completed  || 0, color: 'bg-green-400' },
                  { label: 'In Progress', value: stats?.inProgress || 0, color: 'bg-blue-400' },
                  { label: 'High Priority', value: stats?.highPriority || 0, color: 'bg-red-400' },
                  { label: 'Pending',     value: stats?.pending    || 0, color: 'bg-gray-300 dark:bg-gray-600' },
                ].map(({ label, value, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600 dark:text-gray-400">{label}</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{value}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${color} rounded-full transition-all duration-700`}
                        style={{ width: stats?.total ? `${Math.min(100, (value / stats.total) * 100)}%` : '0%' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
