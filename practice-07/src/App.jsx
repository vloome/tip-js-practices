import { useState } from 'react';
import { tasks as initialTasks, categories } from './data.js';
import { createInitialFilters } from './variant.js';
import {
  addTask,
  getTaskStats,
  removeTask,
  selectTasks,
  toggleTask,
  updateTask,
} from './domain/task-service.js';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStats from './components/TaskStats.jsx';

function getNextTaskId(tasks) {
  if (tasks.length === 0) return 1;
  return Math.max(...tasks.map(task => task.id)) + 1;
}

export default function App() {
  const [tasks, setTasks] = useState(() => initialTasks.map(task => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState('');

  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = editingId === null
    ? null
    : tasks.find(task => task.id === editingId) ?? null;

  function handleSave(value) {
    if (editingId === null) {
      setTasks(previous => addTask(previous, value, getNextTaskId(previous)));
      setNotice('Задача успешно создана.');
      return true;
    }

    if (!tasks.some(task => task.id === editingId)) {
      setNotice('Не удалось сохранить изменения: задача не найдена.');
      return false;
    }

    setTasks(previous => updateTask(previous, editingId, value));
    setEditingId(null);
    setNotice('Изменения задачи сохранены.');
    return true;
  }

  function handleToggle(id) {
    setTasks(previous => toggleTask(previous, id));
    setNotice('Статус задачи изменён.');
  }

  function handleEdit(id) {
    if (!tasks.some(task => task.id === id)) return;
    setEditingId(id);
    setNotice('');
  }

  function handleDelete(id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;

    // Подтверждение находится в обработчике, а не внутри setState updater.
    const accepted = window.confirm(`Удалить задачу «${task.title}»?`);
    if (!accepted) return;

    setTasks(previous => removeTask(previous, id));
    if (editingId === id) setEditingId(null);
    setNotice('Задача удалена.');
  }

  function handleCancelEdit() {
    setEditingId(null);
    setNotice('Редактирование отменено.');
  }

  function handleResetFilters() {
    setFilters({ q: '', completed: '', priority: '', categoryId: '' });
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <p className="eyebrow">Практическая работа № 7</p>
        <h1>Задачи на React</h1>
        <p className="page-description">
          Компонентный интерфейс с локальным состоянием. Данные хранятся в памяти
          страницы; после перезагрузки восстанавливается исходный набор.
        </p>
        <p className="variant-note">
          Вариант {4}: начальный фильтр — средний приоритет.
        </p>
      </header>

      {notice && <p className="app-notice" role="status">{notice}</p>}

      <TaskStats stats={stats} />
      <TaskFilters
        filters={filters}
        categories={categories}
        onChange={setFilters}
        onReset={handleResetFilters}
      />
      <TaskForm
        key={editingId ?? 'new'}
        categories={categories}
        initialTask={editingTask}
        onSave={handleSave}
        onCancel={handleCancelEdit}
      />
      <TaskList
        tasks={visibleTasks}
        categories={categories}
        onToggle={handleToggle}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
      <footer className="page-footer">
        <span>Всего задач: {stats.total}</span>
        <span>Категорий: {categories.length}</span>
        <span>Вариант: 4</span>
      </footer>
    </main>
  );
}
