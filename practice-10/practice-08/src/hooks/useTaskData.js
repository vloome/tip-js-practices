import { useEffect, useRef, useState } from "react";

/**
 * Связывает React-состояние с учебным HTTP API.
 *
 * api.loadInitialData(filters, { signal }) загружает задачи и категории.
 * Все изменения выполняются отдельными запросами API, после успешной
 * мутации запускается новая загрузка с актуальными фильтрами.
 */
export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState({
    tasks: [],
    categories: [],
    meta: { total: 0 },
  });
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);

  // Служебные ссылки не вызывают дополнительный рендер при изменении.
  const mountedRef = useRef(false);
  const mutationControllerRef = useRef(null);

  // В эффект передаются примитивные значения, а не весь объект filters.
  const q = filters?.q ?? "";
  const completed = filters?.completed ?? "";
  const priority = filters?.priority ?? "";
  const categoryId = filters?.categoryId ?? "";

  // Отмечаем жизненный цикл компонента и отменяем активную мутацию при unmount.
  // Эффект корректно работает и с дополнительным циклом StrictMode.
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      mutationControllerRef.current?.abort();
    };
  }, []);

  // Загрузка выполняется при монтировании, смене фильтров и refresh/мутации.
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    setStatus("loading");
    setError(null);

    const currentFilters = { q, completed, priority, categoryId };

    async function load() {
      try {
        const result = await api.loadInitialData(currentFilters, {
          signal: controller.signal,
        });

        // AbortController отменяет обычный fetch, active дополнительно защищает
        // от тестовых/API-реализаций, которые могут вернуть поздний результат.
        if (!active || controller.signal.aborted) return;

        setSnapshot(result);
        setStatus("ready");
        setError(null);
      } catch (cause) {
        // Не показываем отмену и не позволяем старому запросу изменить состояние.
        if (
          !active ||
          controller.signal.aborted ||
          cause?.kind === "aborted"
        ) {
          return;
        }

        setError(cause);
        setStatus("error");
      }
    }

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [api, q, completed, priority, categoryId, revision]);

  function refresh() {
    setRevision((current) => current + 1);
  }

  /**
   * Единая точка выполнения POST/PATCH/DELETE/reset.
   * Ref устанавливается синхронно до первого await, поэтому два быстрых
   * вызова не могут отправить две мутации.
   */
  async function mutate(operation) {
    if (!mountedRef.current || mutationControllerRef.current) {
      return false;
    }

    const controller = new AbortController();
    mutationControllerRef.current = controller;

    setPending(true);
    setMutationError(null);

    try {
      await operation({ signal: controller.signal });

      // Ответ после размонтирования или отменённой операции не меняет React.
      if (!mountedRef.current || controller.signal.aborted) {
        return false;
      }

      // Успешная мутация инициирует новый GET через эффект.
      setRevision((current) => current + 1);
      return true;
    } catch (cause) {
      if (!mountedRef.current || controller.signal.aborted || cause?.kind === "aborted") {
        return false;
      }

      setMutationError(cause);
      return false;
    } finally {
      // Старый вызов не должен освобождать блокировку другой операции.
      if (mutationControllerRef.current === controller) {
        mutationControllerRef.current = null;
      }

      if (mountedRef.current) {
        setPending(false);
      }
    }
  }

  function saveTask(id, value) {
    return mutate(({ signal }) => (
      id == null
        ? api.createTask(value, { signal })
        : api.updateTask(id, value, { signal })
    ));
  }

  function toggleTask(task) {
    return mutate(({ signal }) => (
      api.setTaskCompleted(task.id, !task.completed, { signal })
    ));
  }

  function deleteTask(id) {
    return mutate(({ signal }) => api.deleteTask(id, { signal }));
  }

  function resetData() {
    return mutate(({ signal }) => api.resetDemoData({ signal }));
  }

  return {
    snapshot,
    status,
    error,
    mutationError,
    pending,
    refresh,
    saveTask,
    toggleTask,
    deleteTask,
    resetData,
  };
}
