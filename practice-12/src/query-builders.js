export const taskColumns = `
  id,
  title,
  completed,
  priority,
  category_id AS "categoryId"`;

// В LIKE/ILIKE символы %, _ и \ имеют специальный смысл. API ПР10 выполнял
// буквальный поиск подстроки, поэтому перед добавлением % их нужно экранировать.
export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery(filters) {
  const conditions = [];
  const values = [];
  const add = (condition, value) => {
    values.push(value);
    conditions.push(condition.replace('?', `$${values.length}`));
  };

  if (filters.completed !== null && filters.completed !== undefined) {
    add('completed = ?', filters.completed);
  }
  if (filters.priority !== null && filters.priority !== undefined) {
    add('priority = ?', filters.priority);
  }
  if (filters.categoryId !== null && filters.categoryId !== undefined) {
    add('category_id = ?', filters.categoryId);
  }
  if (filters.q) {
    values.push(`%${escapeLikePattern(filters.q)}%`);
    conditions.push(`title ILIKE $${values.length} ESCAPE '\\'`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')} ` : '';
  return {
    text: `SELECT ${taskColumns} FROM public.tasks ${where}ORDER BY id`,
    values,
  };
}

export function buildUpdateTaskQuery(id, changes) {
  const columns = [
    ['title', 'title'],
    ['completed', 'completed'],
    ['priority', 'priority'],
    ['categoryId', 'category_id'],
  ];
  const values = [];
  const assignments = [];
  for (const [property, column] of columns) {
    if (!Object.hasOwn(changes, property)) continue;
    values.push(changes[property]);
    assignments.push(`${column} = $${values.length}`);
  }
  const unknown = Object.keys(changes).filter(key => !columns.some(([property]) => property === key));
  if (unknown.length) throw new TypeError(`Неизвестные поля изменений: ${unknown.join(', ')}`);
  if (!assignments.length) throw new TypeError('Нужно указать хотя бы одно поле для изменения.');
  values.push(id);
  return {
    text: `UPDATE public.tasks SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING ${taskColumns}`,
    values,
  };
}
