export default function TaskStats({ stats }) {
  return (
    <section className="panel" aria-label="Статистика">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Сводка</p>
          <h2>Статистика задач</h2>
        </div>
      </div>
      <div className="stats-grid">
        <article className="stat-card">
          <span className="stat-label">Всего</span>
          <strong className="stat-value">{stats.total}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Выполнено</span>
          <strong className="stat-value">{stats.completed}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">В работе</span>
          <strong className="stat-value">{stats.active}</strong>
        </article>
      </div>
    </section>
  );
}
