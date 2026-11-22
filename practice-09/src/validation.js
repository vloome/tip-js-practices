import { ApiError } from './errors.js';

const ALLOWED_QUERY_NAMES = new Set([
  'completed',
  'priority',
  'categoryId',
  'q',
]);

const PRIORITIES = new Set(['low', 'medium', 'high']);

function invalidQuery(message) {
  throw new ApiError(400, 'INVALID_QUERY', message);
}

// raw должен быть строкой из положительных десятичных цифр без ведущих нулей.
// Возвращает безопасное положительное целое число либо null.
export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) {
    return null;
  }

  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

// Преобразует URLSearchParams в единый объект фильтров.
// Неизвестные и повторяющиеся параметры считаются ошибкой запроса.
export function parseFilters(searchParams) {
  if (!(searchParams instanceof URLSearchParams)) {
    invalidQuery('Параметры запроса имеют неверный формат.');
  }

  for (const name of searchParams.keys()) {
    if (!ALLOWED_QUERY_NAMES.has(name)) {
      invalidQuery(`Неизвестный параметр: ${name}.`);
    }

    if (searchParams.getAll(name).length !== 1) {
      invalidQuery(`Параметр ${name} не должен повторяться.`);
    }
  }

  let completed = null;
  if (searchParams.has('completed')) {
    const raw = searchParams.get('completed');
    if (raw === 'true') {
      completed = true;
    } else if (raw === 'false') {
      completed = false;
    } else {
      invalidQuery('Параметр completed должен быть true или false.');
    }
  }

  let priority = null;
  if (searchParams.has('priority')) {
    const raw = searchParams.get('priority');
    if (!PRIORITIES.has(raw)) {
      invalidQuery('Параметр priority должен быть low, medium или high.');
    }
    priority = raw;
  }

  let categoryId = null;
  if (searchParams.has('categoryId')) {
    const raw = searchParams.get('categoryId');
    categoryId = parsePositiveId(raw);
    if (categoryId === null) {
      invalidQuery('Параметр categoryId должен быть положительным безопасным целым числом.');
    }
  }

  let q = '';
  if (searchParams.has('q')) {
    q = searchParams.get('q').trim();
    if (q.length > 100) {
      invalidQuery('Параметр q не должен превышать 100 символов.');
    }
  }

  return { completed, priority, categoryId, q };
}
