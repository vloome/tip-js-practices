-- Вариант 4: число задач каждого приоритета, сначала high, затем medium и low.
SELECT priority, count(*) AS task_count
FROM public.tasks
GROUP BY priority
ORDER BY CASE priority
  WHEN 'high' THEN 1
  WHEN 'medium' THEN 2
  WHEN 'low' THEN 3
END;
