import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

function createDraft(categories, task) {
  if (task) {
    return {
      title: task.title,
      priority: task.priority,
      categoryId: String(task.categoryId),
    };
  }

  return {
    title: '',
    priority: 'medium',
    categoryId: String(categories[0]?.id ?? ''),
  };
}

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => createDraft(categories, initialTask));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  function updateField(event) {
    const { name, value } = event.target;
    setDraft(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: undefined }));
    setMessage('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);

    if (!result.valid) {
      setMessage('Проверьте заполнение полей.');
      return;
    }

    try {
      const saved = onSave(result.value);
      if (saved === true) {
        setDraft(createDraft(categories, null));
        setErrors({});
        setMessage('Данные сохранены.');
      } else {
        setMessage('Не удалось сохранить задачу. Проверьте данные и повторите попытку.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Не удалось сохранить задачу.');
    }
  }

  return (
    <section className="panel" aria-label="Форма задачи">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{initialTask ? `Редактирование · ID ${initialTask.id}` : 'Новая запись'}</p>
          <h2>{initialTask ? 'Редактировать задачу' : 'Создать задачу'}</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <label className="field" htmlFor="task-title">
          <span>Название задачи</span>
          <input
            id="task-title"
            name="title"
            type="text"
            value={draft.title}
            onChange={updateField}
            placeholder="Например, подготовить отчёт"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
          />
          {errors.title && <span className="error" id="task-title-error" role="alert">{errors.title}</span>}
        </label>

        <div className="form-grid">
          <label className="field" htmlFor="task-priority">
            <span>Приоритет</span>
            <select
              id="task-priority"
              name="priority"
              value={draft.priority}
              onChange={updateField}
              aria-invalid={Boolean(errors.priority)}
              aria-describedby={errors.priority ? 'task-priority-error' : undefined}
            >
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
            </select>
            {errors.priority && <span className="error" id="task-priority-error" role="alert">{errors.priority}</span>}
          </label>

          <label className="field" htmlFor="task-category">
            <span>Категория</span>
            <select
              id="task-category"
              name="categoryId"
              value={draft.categoryId}
              onChange={updateField}
              aria-invalid={Boolean(errors.categoryId)}
              aria-describedby={errors.categoryId ? 'task-category-error' : undefined}
            >
              {categories.map(category => (
                <option key={category.id} value={String(category.id)}>{category.name}</option>
              ))}
            </select>
            {errors.categoryId && <span className="error" id="task-category-error" role="alert">{errors.categoryId}</span>}
          </label>
        </div>

        {message && <p className="form-message" role="status">{message}</p>}
        <div className="actions form-actions">
          <button className="button button-primary" type="submit">
            {initialTask ? 'Сохранить изменения' : 'Добавить задачу'}
          </button>
          {initialTask && (
            <button className="button button-secondary" type="button" onClick={onCancel}>
              Отмена
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
