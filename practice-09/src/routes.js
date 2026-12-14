import { Router } from 'express';
import { ApiError } from './errors.js';
import { parsePositiveId, parseFilters, validateTaskDraft } from './validation.js';

export function createRouter(store) {
  const router = Router({ caseSensitive: true });
  router.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));

  router.get('/categories', (req, res) => {
    const data = store.listCategories();
    res.json({ data, meta: { total: data.length } });
  });

  router.get('/tasks', (req, res) => {
    const { searchParams } = new URL(req.originalUrl, 'http://localhost');
    const filters = parseFilters(searchParams); // при ошибке бросит 400 INVALID_QUERY
    const data = store.listTasks(filters);
    res.json({ data, meta: { total: data.length, filters } });
  });

  router.get('/tasks/:id', (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) throw new ApiError(400, 'INVALID_ID', 'Некорректный id задачи.');
    const task = store.getTask(id);
    if (!task) throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
    res.json({ data: task });
  });

  // КР3, задание 4: создание задачи с серверной валидацией тела
  router.post('/tasks', (req, res) => {
    const result = validateTaskDraft(req.body, store.listCategories());
    if (!result.valid) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Некорректные данные задачи.', result.errors);
    }
    const task = store.createTask(result.value);
    res.status(201).json({ data: task });
  });

  // Всё остальное на известных путях (POST, PATCH, DELETE...) -> 405.
  // Стоит ПОСЛЕ get, иначе перехватит и чтение.
  router.all('/tasks', (req, res, next) => {
    res.set('Allow', 'GET, HEAD, POST, OPTIONS');
    next(new ApiError(405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается.'));
  });
  router.all(['/health', '/categories', '/tasks/:id'], (req, res, next) => {
    res.set('Allow', 'GET, HEAD, OPTIONS');
    next(new ApiError(405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается.'));
  });

  return router;
}
