import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { useCreateTask, useUpdateTask } from '../../hooks/useTasks';

const blank = { title: '', description: '', status: 'todo', priority: 'medium', due_date: '' };

export default function TaskForm({ open, onClose, task }) {
  const [form, setForm] = useState(blank);
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const isEditing = !!task;

  useEffect(() => {
    if (open) {
      setForm(task ? {
        title:       task.title       || '',
        description: task.description || '',
        status:      task.status      || 'todo',
        priority:    task.priority    || 'medium',
        due_date:    task.due_date    || '',
      } : blank);
    }
  }, [task, open]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, due_date: form.due_date || null };

    if (isEditing) {
      await updateTask.mutateAsync({ id: task.id, ...payload });
    } else {
      await createTask.mutateAsync(payload);
    }
    onClose();
  };

  const busy = createTask.isPending || updateTask.isPending;

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? 'Edit Task' : 'Create New Task'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Title *</label>
          <input className="input" placeholder="Task title..." value={form.title} onChange={set('title')} required minLength={2} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input resize-none" rows={3} placeholder="Add details..." value={form.description} onChange={set('description')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={set('status')}>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="reviewing">Reviewing</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select className="input" value={form.priority} onChange={set('priority')}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label">Due Date</label>
          <input type="date" className="input" value={form.due_date} onChange={set('due_date')} />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button type="submit" className="btn-primary flex-1 justify-center" disabled={busy}>
            {busy ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
