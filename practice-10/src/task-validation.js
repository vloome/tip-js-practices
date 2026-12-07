import { ApiError } from './errors.js';

export function validateTaskInput(value, { partial = false, categoryIds } = {}) {
  const details = Object.create(null);
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    details.body = 'Тело запроса должно быть JSON-объектом.';
  } else {
    const allowed = partial
      ? new Set(['title', 'priority', 'categoryId', 'completed'])
      : new Set(['title', 'priority', 'categoryId']);
    for (const key of Object.keys(value)) {
      if (!allowed.has(key)) details[key] = key === 'id'
        ? 'Идентификатор назначается сервером.'
        : 'Неизвестное поле.';
    }
    for (const key of ['title', 'priority', 'categoryId']) {
      if (!partial && !Object.hasOwn(value, key)) {
        details[key] = 'Обязательное поле.';
        continue;
      }
      if (!Object.hasOwn(value, key)) continue;
      const field = value[key];
      if (key === 'title') {
        if (typeof field !== 'string' || field.trim().length < 1 || field.trim().length > 100) {
          details.title = 'Название должно содержать от 1 до 100 символов.';
        }
      } else if (key === 'priority') {
        if (!['low', 'medium', 'high'].includes(field)) details.priority = 'Недопустимый приоритет.';
      } else if (!Number.isSafeInteger(field) || field <= 0 || !categoryIds?.has(field)) {
        details.categoryId = 'Неизвестная категория.';
      }
    }
    if (Object.hasOwn(value, 'completed') && typeof value.completed !== 'boolean') {
      details.completed = 'Поле completed должно быть логическим значением.';
    }
    if (partial && Object.keys(value).length === 0) details.body = 'PATCH должен содержать хотя бы одно поле.';
  }
  if (Object.keys(details).length) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', details);
  }
  const result = {};
  if (Object.hasOwn(value, 'title')) result.title = value.title.trim();
  if (Object.hasOwn(value, 'priority')) result.priority = value.priority;
  if (Object.hasOwn(value, 'categoryId')) result.categoryId = value.categoryId;
  if (partial && Object.hasOwn(value, 'completed')) result.completed = value.completed;
  return result;
}
