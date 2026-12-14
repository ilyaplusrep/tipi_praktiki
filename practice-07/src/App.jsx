import { useState } from 'react';
import { tasks as initialTasks, categories } from './data.js';
import { createInitialFilters } from './variant.js';
import { selectTasks, getTaskStats, addTask, updateTask, toggleTask, removeTask } from './domain/task-service.js';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStats from './components/TaskStats.jsx';

const nextId = tasks => (tasks.length === 0 ? 1 : Math.max(...tasks.map(task => task.id)) + 1);

export default function App() {
  const [tasks, setTasks] = useState(() => initialTasks.map(task => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);

  // Производные данные — считаются на каждом рендере, отдельного состояния нет
  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = tasks.find(task => task.id === editingId) ?? null;

  function handleSave(value) {
    if (editingId === null) {
      setTasks(previous => addTask(previous, value, nextId(previous)));
      return true;
    }
    if (!editingTask) return false; // задачу удалили, пока её редактировали
    setTasks(previous => updateTask(previous, editingId, value));
    setEditingId(null);
    return true;
  }

  function handleToggle(id) {
    setTasks(previous => toggleTask(previous, id));
  }

  function handleDelete(id) {
    // confirm — побочное действие, поэтому ДО setTasks, а не внутри
    if (!window.confirm('Удалить задачу?')) return;
    setTasks(previous => removeTask(previous, id));
    if (id === editingId) setEditingId(null);
  }

  return (
    <main>
      <h1>Задачи на React</h1>
      <p>ПР7: данные в памяти. Обновление страницы восстанавливает исходный набор.</p>
      <TaskStats stats={stats} />
      <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
      <TaskForm
        key={editingId ?? 'new'}
        categories={categories}
        initialTask={editingTask}
        onSave={handleSave}
        onCancel={() => setEditingId(null)}
      />
      <TaskList
        tasks={visibleTasks}
        categories={categories}
        onToggle={handleToggle}
        onEdit={setEditingId}
        onDelete={handleDelete}
      />
    </main>
  );
}
