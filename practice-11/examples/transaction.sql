-- Учебное изменение исходной задачи с последующим откатом.
-- Запускать отдельно БЕЗ флага psql -1.
BEGIN;
SELECT id, completed FROM public.tasks WHERE id = 4;
UPDATE public.tasks SET completed = true WHERE id = 4 RETURNING id, completed;
ROLLBACK;
SELECT id, completed FROM public.tasks WHERE id = 4;

-- Проверка LEFT JOIN для временной пустой категории; после ROLLBACK она исчезает.
BEGIN;
INSERT INTO public.categories (name) VALUES ('Временная пустая категория') RETURNING id, name;
SELECT c.id, c.name, count(t.id) AS task_count
FROM public.categories AS c
LEFT JOIN public.tasks AS t ON t.category_id = c.id
WHERE c.name = 'Временная пустая категория'
GROUP BY c.id, c.name
ORDER BY c.id;
SELECT c.id, c.name,
       count(t.id) FILTER (WHERE t.completed = true) AS completed_count,
       count(t.id) FILTER (WHERE t.completed = false) AS pending_count
FROM public.categories AS c
LEFT JOIN public.tasks AS t ON t.category_id = c.id
WHERE c.name = 'Временная пустая категория'
GROUP BY c.id, c.name
ORDER BY c.id;
ROLLBACK;
SELECT count(*) AS temporary_category_remaining
FROM public.categories
WHERE name = 'Временная пустая категория';
