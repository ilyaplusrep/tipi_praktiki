import { ApiError } from './errors.js';

const ALLOWED = ['completed', 'priority', 'categoryId', 'q'];
const PRIORITIES = ['low', 'medium', 'high'];
const ID_PATTERN = /^[1-9]\d*$/; // без нулей впереди, знаков, точек и пробелов

// raw: строка; результат: безопасное положительное целое либо null.
export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !ID_PATTERN.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

const invalid = message => new ApiError(400, 'INVALID_QUERY', message);

// URLSearchParams -> { completed: boolean|null, priority: string|null,
// categoryId: number|null, q: string }. Ошибка: ApiError(400, 'INVALID_QUERY', ...).
// Неизвестные и повторяющиеся параметры запрещены. Правила — в методичке.
export function parseFilters(searchParams) {
  // 1. Только разрешённые имена
  for (const name of searchParams.keys()) {
    if (!ALLOWED.includes(name)) throw invalid(`Неизвестный параметр: ${name}.`);
  }
  // 2. Каждое имя — не больше одного раза
  for (const name of ALLOWED) {
    if (searchParams.getAll(name).length > 1) throw invalid(`Параметр ${name} указан несколько раз.`);
  }

  // 3. Значения
  const filters = { completed: null, priority: null, categoryId: null, q: '' };

  if (searchParams.has('completed')) {
    const raw = searchParams.get('completed');
    if (raw !== 'true' && raw !== 'false') throw invalid('completed должен быть true или false.');
    filters.completed = raw === 'true'; // НЕ Boolean(raw): Boolean('false') === true
  }

  if (searchParams.has('priority')) {
    const raw = searchParams.get('priority');
    if (!PRIORITIES.includes(raw)) throw invalid('priority должен быть low, medium или high.');
    filters.priority = raw;
  }

  if (searchParams.has('categoryId')) {
    const id = parsePositiveId(searchParams.get('categoryId'));
    if (id === null) throw invalid('categoryId должен быть положительным целым числом.');
    filters.categoryId = id;
  }

  if (searchParams.has('q')) {
    const q = searchParams.get('q').trim();
    if (q.length > 100) throw invalid('q не длиннее 100 символов.');
    filters.q = q;
  }

  return filters;
}

// КР3, задание 4: проверка тела POST /api/tasks.
// body — то, что прислал клиент (может быть чем угодно). Возвращает { valid, value, errors }.
export function validateTaskDraft(body, categories) {
  const draft = body !== null && typeof body === 'object' ? body : {};
  const errors = {};

  let title = '';
  if (typeof draft.title !== 'string') {
    errors.title = 'Название обязательно и должно быть строкой.';
  } else {
    title = draft.title.trim();
    if (title.length === 0) errors.title = 'Название не может быть пустым.';
    else if (title.length > 100) errors.title = 'Название не длиннее 100 символов.';
  }

  if (!PRIORITIES.includes(draft.priority)) {
    errors.priority = 'Приоритет: low, medium или high.';
  }

  const categoryId = draft.categoryId;
  if (!Number.isSafeInteger(categoryId) || categoryId <= 0 || !categories.some(c => c.id === categoryId)) {
    errors.categoryId = 'Категория должна быть id существующей категории.';
  }

  const valid = Object.keys(errors).length === 0;
  return { valid, value: valid ? { title, priority: draft.priority, categoryId } : null, errors };
}
