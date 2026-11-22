import TaskItem from './TaskItem.jsx';

export default function TaskList({ tasks, categories, onToggle, onEdit, onDelete }) {
  const categoryNames = new Map(categories.map(category => [category.id, category.name]));

  return (
    <section className="panel" aria-label="Список задач">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Рабочий список</p>
          <h2>Задачи</h2>
        </div>
        <span className="result-count">Найдено: {tasks.length}</span>
      </div>

      {tasks.length === 0 ? (
        <p className="empty-state" role="status">По выбранным условиям задачи не найдены.</p>
      ) : (
        <ul className="task-list">
          {tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              categoryName={categoryNames.get(task.categoryId) ?? 'Без категории'}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
