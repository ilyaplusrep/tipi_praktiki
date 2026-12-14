import { useCallback, useEffect, useRef, useState } from 'react';

// Основное задание ПР8. Реализовать эффекты и операции по контракту методички.
// api передаётся зависимостью, поэтому хук проверяется без настоящей сети.
export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState({ tasks: [], categories: [], meta: { total: 0 } });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0); // +1 = «загрузи заново»

  const mountedRef = useRef(false); // смонтирован ли компонент
  const mutationRef = useRef(null); // AbortController текущей мутации (он же блокировка)

  // Примитивы вместо объекта filters: эффект перезапустится только при реальном изменении
  const { q, completed, priority, categoryId } = filters;

  // 1. Загрузка: при смене фильтров или revision
  useEffect(() => {
    let active = true; // актуален ли ЭТОТ запуск эффекта
    const controller = new AbortController();

    setStatus('loading');
    setError(null);

    async function load() {
      try {
        const data = await api.loadInitialData({ q, completed, priority, categoryId }, { signal: controller.signal });
        if (!active) return; // запоздавший ответ — выбрасываем
        setSnapshot(data);
        setStatus('ready');
      } catch (loadError) {
        if (!active || controller.signal.aborted) return; // запоздавшая ошибка — тоже
        setError(loadError);
        setStatus('error'); // snapshot не трогаем: остаётся последний успешный
      }
    }
    void load();

    return () => {
      active = false; // сначала помечаем неактуальным,
      controller.abort(); // потом отменяем запрос
    };
  }, [api, q, completed, priority, categoryId, revision]);

  // 2. Служебный эффект: признак монтирования + отмена мутации при уходе со страницы
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      mutationRef.current?.abort();
      mutationRef.current = null;
    };
  }, []);

  const refresh = useCallback(() => setRevision(previous => previous + 1), []);

  // 3. Общая обёртка для POST / PATCH / DELETE
  const mutate = useCallback(async operation => {
    if (!mountedRef.current || mutationRef.current) return false; // уже идёт запись — второй клик игнорируем

    const controller = new AbortController();
    mutationRef.current = controller; // ставим блокировку СРАЗУ, до первого await
    setPending(true);
    setMutationError(null);

    try {
      await operation(controller.signal);
      if (!mountedRef.current || controller.signal.aborted) return false;
      setRevision(previous => previous + 1); // успех -> новый GET с актуальными фильтрами
      return true;
    } catch (mutationErr) {
      if (mountedRef.current && !controller.signal.aborted) setMutationError(mutationErr);
      return false;
    } finally {
      if (mutationRef.current === controller) mutationRef.current = null; // снимаем только СВОЮ блокировку
      if (mountedRef.current) setPending(false);
    }
  }, []);

  const saveTask = useCallback(
    (id, value) =>
      mutate(signal => (id === null ? api.createTask(value, { signal }) : api.updateTask(id, value, { signal }))),
    [api, mutate]
  );
  const toggleTask = useCallback(
    task => mutate(signal => api.setTaskCompleted(task.id, !task.completed, { signal })),
    [api, mutate]
  );
  const deleteTask = useCallback(id => mutate(signal => api.deleteTask(id, { signal })), [api, mutate]);
  const resetData = useCallback(() => mutate(signal => api.resetDemoData({ signal })), [api, mutate]);

  // Три состояния «по-простому»: данные, флаг загрузки, ошибка
  const tasks = snapshot.tasks;
  const isLoading = status === 'loading';

  return {
    tasks, isLoading, error,
    snapshot, status, mutationError, pending, refresh, saveTask, toggleTask, deleteTask, resetData,
  };
}
