// Чистые функции предметной логики ПР7. Не зависят от React и не изменяют аргументы.

const PRIORITIES = new Set(['low', 'medium', 'high']);

function normalizeCategoryId(rawCategoryId, categories) {
  if (typeof rawCategoryId === 'number') {
    if (!Number.isSafeInteger(rawCategoryId)) return null;
    return categories.some(category => category.id === rawCategoryId)
      ? rawCategoryId
      : null;
  }

  if (typeof rawCategoryId !== 'string' || !/^\d+$/.test(rawCategoryId.trim())) {
    return null;
  }

  const categoryId = Number(rawCategoryId.trim());
  if (!Number.isSafeInteger(categoryId)) return null;
  return categories.some(category => category.id === categoryId)
    ? categoryId
    : null;
}

export function validateTaskDraft(draft, categories) {
  const errors = {};
  const source = draft && typeof draft === 'object' ? draft : {};

  if (typeof source.title !== 'string') {
    errors.title = 'Название должно быть строкой.';
  } else {
    const title = source.title.trim();
    if (title.length < 1 || title.length > 100) {
      errors.title = 'Название должно содержать от 1 до 100 символов.';
    }
  }

  if (!PRIORITIES.has(source.priority)) {
    errors.priority = 'Выберите допустимый приоритет.';
  }

  const categoryId = normalizeCategoryId(source.categoryId, categories);
  if (categoryId === null) {
    errors.categoryId = 'Выберите существующую категорию.';
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    value: valid
      ? {
          title: source.title.trim(),
          priority: source.priority,
          categoryId,
        }
      : null,
    errors,
  };
}

export function selectTasks(tasks, filters) {
  const q = typeof filters?.q === 'string' ? filters.q.trim().toLocaleLowerCase() : '';
  const completed = filters?.completed ?? '';
  const priority = filters?.priority ?? '';
  const categoryId = filters?.categoryId ?? '';

  return tasks.filter(task => {
    if (q && !task.title.toLocaleLowerCase().includes(q)) return false;
    if (completed === 'true' && task.completed !== true) return false;
    if (completed === 'false' && task.completed !== false) return false;
    if (priority !== '' && task.priority !== priority) return false;
    if (categoryId !== '' && task.categoryId !== Number(categoryId)) return false;
    return true;
  });
}

export function getTaskStats(tasks) {
  const total = tasks.length;
  const completed = tasks.reduce((count, task) => count + (task.completed ? 1 : 0), 0);
  return { total, completed, active: total - completed };
}

export function addTask(tasks, value, id) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new TypeError('ID должен быть положительным безопасным целым числом.');
  }
  if (tasks.some(task => task.id === id)) {
    throw new Error(`Задача с ID ${id} уже существует.`);
  }
  return [
    ...tasks,
    {
      id,
      title: value.title,
      completed: false,
      priority: value.priority,
      categoryId: value.categoryId,
    },
  ];
}

export function updateTask(tasks, id, value) {
  const index = tasks.findIndex(task => task.id === id);
  if (index === -1) return tasks;

  return tasks.map(task => task.id === id
    ? {
        ...task,
        title: value.title,
        priority: value.priority,
        categoryId: value.categoryId,
      }
    : task);
}

export function toggleTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.map(task => task.id === id
    ? { ...task, completed: !task.completed }
    : task);
}

export function removeTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.filter(task => task.id !== id);
}
