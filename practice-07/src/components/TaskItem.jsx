const PRIORITY_LABELS = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export default function TaskItem({ task, categoryName, onToggle, onEdit, onDelete }) {
  return (
    <li className={`task-card${task.completed ? ' task-card-completed' : ''}`}>
      <div className="task-card-main">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <span className={`priority-badge priority-${task.priority}`}>
            {PRIORITY_LABELS[task.priority]}
          </span>
        </div>
        <p className="task-meta">
          <span>ID: {task.id}</span>
          <span>{categoryName}</span>
          <span>{task.completed ? 'Выполнена' : 'В работе'}</span>
        </p>
      </div>
      <div className="actions" aria-label={`Действия для задачи ${task.id}`}>
        <button type="button" className="button button-secondary" onClick={() => onToggle(task.id)}>
          {task.completed ? 'Вернуть в работу' : 'Завершить'}
        </button>
        <button type="button" className="button button-secondary" onClick={() => onEdit(task.id)}>
          Редактировать
        </button>
        <button type="button" className="button button-danger" onClick={() => onDelete(task.id)}>
          Удалить
        </button>
      </div>
    </li>
  );
}
