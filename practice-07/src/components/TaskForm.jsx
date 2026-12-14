import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

function createDraft(initialTask, categories) {
  if (initialTask) {
    return {
      title: initialTask.title,
      priority: initialTask.priority,
      categoryId: String(initialTask.categoryId),
    };
  }
  return { title: '', priority: 'medium', categoryId: String(categories[0]?.id ?? '') };
}

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => createDraft(initialTask, categories));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const isEditing = initialTask !== null;

  function handleChange(event) {
    setDraft({ ...draft, [event.target.name]: event.target.value });
  }

  function handleSubmit(event) {
    event.preventDefault(); // без этого браузер перезагрузит страницу
    setMessage('');
    setSaveError('');

    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    if (!result.valid) return; // ввод остаётся в полях

    const saved = onSave(result.value);
    if (!saved) {
      setSaveError('Не удалось сохранить: задача уже удалена.');
      return;
    }
    if (!isEditing) setDraft(createDraft(null, categories)); // очищаем только после успеха
    setMessage(isEditing ? 'Изменения сохранены.' : 'Задача создана.');
  }

  const fieldProps = name => ({
    id: `task-${name}`,
    name,
    value: draft[name],
    onChange: handleChange,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `task-${name}-error` : undefined,
  });

  return (
    <section aria-label="Форма задачи">
      <h2>{isEditing ? `Редактирование задачи ${initialTask.id}` : 'Новая задача'}</h2>
      <form noValidate onSubmit={handleSubmit}>
        <label htmlFor="task-title">Название</label>
        <input type="text" {...fieldProps('title')} />
        {errors.title && <p className="error" id="task-title-error">{errors.title}</p>}

        <label htmlFor="task-priority">Приоритет</label>
        <select {...fieldProps('priority')}>
          <option value="low">Низкий</option>
          <option value="medium">Средний</option>
          <option value="high">Высокий</option>
        </select>
        {errors.priority && <p className="error" id="task-priority-error">{errors.priority}</p>}

        <label htmlFor="task-categoryId">Категория</label>
        <select {...fieldProps('categoryId')}>
          {categories.map(category => (
            <option key={category.id} value={String(category.id)}>{category.name}</option>
          ))}
        </select>
        {errors.categoryId && <p className="error" id="task-categoryId-error">{errors.categoryId}</p>}

        <div className="actions">
          <button type="submit">{isEditing ? 'Сохранить' : 'Создать'}</button>
          {isEditing && <button type="button" onClick={onCancel}>Отмена</button>}
        </div>
      </form>
      <p role="status">{message}</p>
      {saveError && <p role="alert">{saveError}</p>}
    </section>
  );
}
