// Возвращает новую выборку. Исходный массив и его элементы не изменяются.
// Все активные фильтры объединяются логическим И.
export function selectTasks(tasks, filters = {}) {
  const {
    completed = null,
    priority = null,
    categoryId = null,
    q = '',
  } = filters ?? {};

  const normalizedQuery = q.toLocaleLowerCase('ru-RU');

  return tasks.filter((task) => {
    if (completed !== null && task.completed !== completed) {
      return false;
    }

    if (priority !== null && task.priority !== priority) {
      return false;
    }

    if (categoryId !== null && task.categoryId !== categoryId) {
      return false;
    }

    if (
      normalizedQuery !== '' &&
      !task.title.toLocaleLowerCase('ru-RU').includes(normalizedQuery)
    ) {
      return false;
    }

    return true;
  });
}

// ID задачи не является индексом массива: ищем запись по полю id.
export function findTask(tasks, id) {
  return tasks.find((task) => task.id === id) ?? null;
}
