export default function TaskFilters({ filters, categories, onChange, onReset }) {
  function updateField(event) {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  }

  return (
    <section className="panel" aria-label="Фильтры">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Поиск и отбор</p>
          <h2>Фильтры</h2>
        </div>
        <button className="button button-secondary" type="button" onClick={onReset}>
          Сбросить фильтры
        </button>
      </div>

      <div className="filters-grid">
        <label className="field" htmlFor="filter-q">
          <span>Поиск по названию</span>
          <input
            id="filter-q"
            name="q"
            type="search"
            value={filters.q}
            onChange={updateField}
            placeholder="Введите текст"
          />
        </label>

        <label className="field" htmlFor="filter-completed">
          <span>Статус</span>
          <select id="filter-completed" name="completed" value={filters.completed} onChange={updateField}>
            <option value="">Все</option>
            <option value="false">В работе</option>
            <option value="true">Выполненные</option>
          </select>
        </label>

        <label className="field" htmlFor="filter-priority">
          <span>Приоритет</span>
          <select id="filter-priority" name="priority" value={filters.priority} onChange={updateField}>
            <option value="">Все приоритеты</option>
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>
        </label>

        <label className="field" htmlFor="filter-category">
          <span>Категория</span>
          <select id="filter-category" name="categoryId" value={filters.categoryId} onChange={updateField}>
            <option value="">Все категории</option>
            {categories.map(category => (
              <option key={category.id} value={String(category.id)}>{category.name}</option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
