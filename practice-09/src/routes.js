import { Router } from 'express';
import { ApiError } from './errors.js';
import { parsePositiveId, parseFilters } from './validation.js';

export function createRouter(store) {
  const router = Router({ caseSensitive: true });

  router.get('/health', (req, res) => {
    return res.status(200).json({ data: { status: 'ok' } });
  });

  router.get('/categories', (req, res) => {
    const data = store.listCategories();
    return res.status(200).json({
      data,
      meta: { total: data.length },
    });
  });

  router.get('/tasks', (req, res) => {
    const url = new URL(req.originalUrl, 'http://localhost');
    const filters = parseFilters(url.searchParams);
    const data = store.listTasks(filters);

    return res.status(200).json({
      data,
      meta: {
        total: data.length,
        filters,
      },
    });
  });

  router.get('/tasks/:id', (req, res) => {
    const id = parsePositiveId(req.params.id);

    if (id === null) {
      throw new ApiError(400, 'INVALID_ID', 'Некорректный идентификатор задачи.');
    }

    const task = store.getTask(id);
    if (!task) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
    }

    return res.status(200).json({ data: task });
  });

  // Эти обработчики идут после GET: известные, но неподдерживаемые методы
  // должны получать 405, а неизвестные пути обрабатываются в app.js.
  const methodNotAllowed = (req, res, next) => {
    res.set('Allow', 'GET, HEAD, OPTIONS');
    next(new ApiError(
      405,
      'METHOD_NOT_ALLOWED',
      `Метод ${req.method} не поддерживается для этого маршрута.`,
    ));
  };

  router.all('/health', methodNotAllowed);
  router.all('/categories', methodNotAllowed);
  router.all('/tasks', methodNotAllowed);
  router.all('/tasks/:id', methodNotAllowed);

  return router;
}
