// Чистые функции: без React, DOM, сети, случайных значений и изменения аргументов.
// Точные контракты и допустимые входы приведены в методичке.

const PRIORITIES = ['low', 'medium', 'high'];

// "2" -> 2, "2x" / "" / 1.5 -> null
function toCategoryId(raw) {
  if (typeof raw === 'number') return Number.isInteger(raw) ? raw : null;
  if (typeof raw !== 'string' || !/^\d+$/.test(raw.trim())) return null;
  return Number(raw.trim());
}

export function validateTaskDraft(draft, categories) {
  const errors = {};

  const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
  if (title.length === 0) errors.title = 'Введите название задачи';
  else if (title.length > 100) errors.title = 'Название не длиннее 100 символов';

  const priority = draft?.priority;
  if (!PRIORITIES.includes(priority)) errors.priority = 'Выберите приоритет';

  const categoryId = toCategoryId(draft?.categoryId);
  if (categoryId === null || !categories.some(c => c.id === categoryId)) {
    errors.categoryId = 'Выберите существующую категорию';
  }

  const valid = Object.keys(errors).length === 0;
  return { valid, value: { title, priority, categoryId }, errors };
}

export function selectTasks(tasks, filters) {
  const q = filters.q.trim().toLowerCase();
  return tasks.filter(task => {
    if (q && !task.title.toLowerCase().includes(q)) return false;
    if (filters.completed && task.completed !== (filters.completed === 'true')) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.categoryId && task.categoryId !== Number(filters.categoryId)) return false;
    return true;
  });
}

export function getTaskStats(tasks) {
  const completed = tasks.filter(task => task.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed };
}

export function addTask(tasks, value, id) {
  if (!Number.isInteger(id) || id <= 0) throw new Error('id должен быть целым положительным');
  if (tasks.some(task => task.id === id)) throw new Error(`id ${id} уже занят`);
  return [...tasks, { id, ...value, completed: false }];
}

export function updateTask(tasks, id, value) {
  return tasks.map(task =>
    task.id === id
      ? { ...task, title: value.title, priority: value.priority, categoryId: value.categoryId }
      : task
  );
}

export function toggleTask(tasks, id) {
  return tasks.map(task => (task.id === id ? { ...task, completed: !task.completed } : task));
}

export function removeTask(tasks, id) {
  return tasks.filter(task => task.id !== id);
}
