import React, { useState } from 'react';
import { CheckCircle2, Pencil, Trash2, UserPlus } from 'lucide-react';
import { useLogs } from '../hooks/useLogs';
import Topbar from '../components/layout/Topbar';
import Avatar from '../components/ui/Avatar';
import { format, isToday, isYesterday } from 'date-fns';

const actionMap = {
  task_created: { label: 'created task',    icon: CheckCircle2, color: 'text-green-500 bg-green-50 dark:bg-green-900/20' },
  task_updated: { label: 'updated task',    icon: Pencil,       color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
  task_deleted: { label: 'deleted task',    icon: Trash2,       color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
  user_joined:  { label: 'joined the team', icon: UserPlus,     color: 'text-primary-500 bg-primary-50 dark:bg-primary-900/20' },
};

function groupLogs(logs) {
  const groups = {};
  (logs || []).forEach(log => {
    const d = new Date(log.createdAt);
    const key = isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : format(d, 'MMMM d, yyyy');
    if (!groups[key]) groups[key] = [];
    groups[key].push(log);
  });
  return groups;
}

export default function ActivityLogsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useLogs(page);
  const grouped = groupLogs(data?.logs);

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Activity Logs" />
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-3xl mx-auto">

          {/* Page header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Activity Logs</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Track every action across your workspace</p>
            </div>
            {data && (
              <div className="text-right">
                <p className="text-2xl font-bold text-primary-600">{data.total}</p>
                <p className="text-xs text-gray-400">total events</p>
              </div>
            )}
          </div>

          {/* Loading skeletons */}
          {isLoading && (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse flex gap-4 p-4 card">
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
                    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !data?.logs?.length && (
            <div className="card p-12 text-center">
              <p className="text-gray-400">No activity yet. Create a task to get started.</p>
            </div>
          )}

          {/* Grouped logs */}
          {!isLoading && Object.entries(grouped).map(([dateLabel, logs]) => (
            <div key={dateLabel} className="mb-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{dateLabel}</p>
                <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800" />
              </div>

              <div className="space-y-2">
                {logs.map(log => {
                  const cfg = actionMap[log.action] || actionMap.task_updated;
                  const Icon = cfg.icon;
                  const userName = log.user?.name || 'Unknown user';
                  const taskTitle = log.task?.title || log.metadata?.taskTitle;

                  return (
                    <div key={log.id} className="card px-4 py-3 flex items-center gap-4 hover:shadow-card-hover transition-all animate-fade-in">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
                        <Icon size={14} />
                      </div>
                      <Avatar name={userName} size="xs" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 dark:text-gray-200">
                          <span className="font-semibold">{userName}</span>
                          {' '}{cfg.label}
                          {taskTitle && <span className="font-semibold"> &ldquo;{taskTitle}&rdquo;</span>}
                        </p>
                        {log.metadata?.oldStatus && log.metadata?.newStatus && (
                          <p className="text-xs text-gray-400 mt-0.5">
                            {log.metadata.oldStatus} → {log.metadata.newStatus}
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 flex-shrink-0">
                        {format(new Date(log.createdAt), 'h:mm a')}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Pagination */}
          {data && data.total > 30 && (
            <div className="flex justify-center gap-3 mt-4">
              <button className="btn-secondary py-1.5 px-4 text-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                Previous
              </button>
              <button className="btn-secondary py-1.5 px-4 text-sm" disabled={data.logs?.length < 30} onClick={() => setPage(p => p + 1)}>
                Load More
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
