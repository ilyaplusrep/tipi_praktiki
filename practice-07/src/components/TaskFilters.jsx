const EMPTY_FILTERS = { q: '', completed: '', priority: '', categoryId: '' };
// Быстрые кнопки статуса: значение поля completed -> подпись
const STATUS_BUTTONS = [
  { value: '', label: 'Все' },
  { value: 'false', label: 'В работе' },
  { value: 'true', label: 'Завершенные' },
];

export default function TaskFilters({ filters, categories, onChange }) {
  // Одна функция на все поля: имя поля берём из атрибута name
  function handleChange(event) {
    onChange({ ...filters, [event.target.name]: event.target.value });
  }

  return (
    <section aria-label="Фильтры">
      <h2>Фильтры</h2>
      <div className="status-buttons" role="group" aria-label="Статус">
        {STATUS_BUTTONS.map(button => {
          const active = filters.completed === button.value;
          return (
            <button
              key={button.label}
              type="button"
              className={active ? 'active' : ''}
              aria-pressed={active}
              onClick={() => onChange({ ...filters, completed: button.value })}
            >
              {button.label}
            </button>
          );
        })}
      </div>

      <label htmlFor="filter-q">Поиск</label>
      <input id="filter-q" name="q" type="search" value={filters.q} onChange={handleChange} />

      <label htmlFor="filter-priority">Приоритет</label>
      <select id="filter-priority" name="priority" value={filters.priority} onChange={handleChange}>
        <option value="">Любой</option>
        <option value="low">Низкий</option>
        <option value="medium">Средний</option>
        <option value="high">Высокий</option>
      </select>

      <label htmlFor="filter-category">Категория</label>
      <select id="filter-category" name="categoryId" value={filters.categoryId} onChange={handleChange}>
        <option value="">Любая</option>
        {categories.map(category => (
          <option key={category.id} value={String(category.id)}>{category.name}</option>
        ))}
      </select>

      <div className="actions">
        <button type="button" onClick={() => onChange(EMPTY_FILTERS)}>Сбросить фильтры</button>
      </div>
    </section>
  );
}
