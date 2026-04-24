import React, { useState } from 'react';
import { Plus, Filter } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import Topbar from '../components/layout/Topbar';
import TaskTable from '../components/tasks/TaskTable';
import TaskForm from '../components/tasks/TaskForm';

export default function TasksPage() {
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const { data, isLoading } = useTasks(filters);

  const setFilter = (k) => (e) => setFilters(f => ({ ...f, [k]: e.target.value, page: 1 }));

  const handleEdit = (task) => { setEditTask(task); setModalOpen(true); };
  const handleCreate = () => { setEditTask(null); setModalOpen(true); };
  const handleClose = () => { setModalOpen(false); setEditTask(null); };

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Tasks" onSearch={(q) => setFilters(f => ({ ...f, search: q, page: 1 }))} />

      <div className="flex-1 p-6 space-y-4 overflow-y-auto">

        {/* Filters row */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-sm text-gray-500">
            <Filter size={14} />
            <span className="font-medium">Filter:</span>
          </div>

          <select className="input w-auto py-1.5 text-sm" value={filters.status} onChange={setFilter('status')}>
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="reviewing">Reviewing</option>
            <option value="done">Done</option>
          </select>

          <select className="input w-auto py-1.5 text-sm" value={filters.priority} onChange={setFilter('priority')}>
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <button onClick={handleCreate} className="btn-primary ml-auto">
            <Plus size={16} /> New Task
          </button>
        </div>

        {data && (
          <p className="text-xs text-gray-400">{data.total} task{data.total !== 1 ? 's' : ''} found</p>
        )}

        <TaskTable tasks={data?.tasks} isLoading={isLoading} onEdit={handleEdit} />

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              className="btn-secondary py-1.5 px-4 text-sm"
              disabled={filters.page <= 1}
              onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
            >
              Prev
            </button>
            <span className="text-sm text-gray-500">
              Page {data.page} of {data.totalPages}
            </span>
            <button
              className="btn-secondary py-1.5 px-4 text-sm"
              disabled={filters.page >= data.totalPages}
              onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <TaskForm open={modalOpen} onClose={handleClose} task={editTask} />
    </div>
  );
}
