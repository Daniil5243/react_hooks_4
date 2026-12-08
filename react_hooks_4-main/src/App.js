import { useReducer, useState, useMemo, useCallback, useDeferredValue, useTransition, useRef, useEffect } from 'react';
import { tasksReducer } from './tasksReducer.js';
import { AddTaskForm } from './components/AddTaskForm.jsx';
import { TaskList } from './components/TaskList.jsx';
import { useTheme } from './ThemeContext.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { SearchBox } from './components/SearchBox.jsx';
import { useOnlineStatus } from './hooks/useOnlineStatus.js';

const API_URL = 'http://localhost:3001/api/tasks';

function makeTestTasks() {
  return Array.from({ length: 2000 }, (_, i) => ({
    id: 'test-' + Date.now() + '-' + i,
    text: 'Тестовая задача ' + (i + 1),
    done: false,
  }));
}

export default function App() {
  const [tasks, dispatch] = useReducer(tasksReducer, []);
  const online = useOnlineStatus();

  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        const normalized = data.map((t) => ({ ...t, done: Boolean(t.done) }));
        dispatch({ type: 'set', tasks: normalized });
      })
      .catch((err) => console.error('Ошибка загрузки задач:', err));
  }, []);

  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [isPending, startTransition] = useTransition();
  const searchRef = useRef(null);

  const { theme } = useTheme();
  const [filter, setFilter] = useState('all');

  const visibleTasks = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const byFilter = filter === 'all' || (filter === 'done' ? t.done : !t.done);
      return byFilter && t.text.toLowerCase().includes(q);
    });
  }, [tasks, deferredQuery, filter]);

  const doneCount = useMemo(() => tasks.filter((t) => t.done).length, [tasks]);

  const handleAdd = useCallback(async (text) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, done: false }),
      });
      if (!res.ok) throw new Error('Ошибка создания');
      const created = await res.json();
      dispatch({
        type: 'add',
        task: { ...created, done: Boolean(created.done) },
      });
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleToggle = useCallback(async (id) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done: !target.done }),
      });
      if (!res.ok) throw new Error('Ошибка обновления');
      dispatch({ type: 'toggle', id });
    } catch (err) {
      console.error(err);
    }
  }, [tasks]);

  const handleRemove = useCallback(async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Ошибка удаления');
      dispatch({ type: 'remove', id });
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleRename = useCallback(async (id, text) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error('Ошибка переименования');
      dispatch({ type: 'rename', id, text });
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleClearDone = useCallback(async () => {
    const doneTasks = tasks.filter((t) => t.done);
    await Promise.all(
      doneTasks.map((t) => fetch(`${API_URL}/${t.id}`, { method: 'DELETE' }))
    );
    dispatch({ type: 'clearDone' });
  }, [tasks]);

  const handleClearAll = useCallback(async () => {
    await Promise.all(
      tasks.map((t) => fetch(`${API_URL}/${t.id}`, { method: 'DELETE' }))
    );
    dispatch({ type: 'clearAll' });
  }, [tasks]);

  return (
    <div className={'app ' + theme}>
      <div className="card">
        <header className="top">
          <h1>Менеджер задач</h1>
          <ThemeToggle />
        </header>
        <p className="muted">{online ? 'Онлайн' : 'Нет сети'}</p>

        <AddTaskForm onAdd={handleAdd} />

        <div className="tabs">
          {[
            ['all', 'Все'],
            ['active', 'Активные'],
            ['done', 'Готовые'],
          ].map(([key, label]) => (
            <button
              key={key}
              className={filter === key ? 'active' : ''}
              onClick={() => startTransition(() => setFilter(key))}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="toolbar">
          <SearchBox ref={searchRef} value={query} onChange={setQuery} />
          <button onClick={() => searchRef.current.clear()}>Сбросить</button>
        </div>

        <p className="muted">
          Всего: {tasks.length}, выполнено: {doneCount}
          {isPending && ' · обновляем...'}
        </p>
        <TaskList
          tasks={visibleTasks}
          onToggle={handleToggle}
          onRemove={handleRemove}
          onRename={handleRename}
        />
        <div className="toolbar">
          <button onClick={handleClearDone}>Удалить выполненные</button>
          <button onClick={() => dispatch({ type: 'addMany', tasks: makeTestTasks() })}>
            +2000 тестовых
          </button>
          <button onClick={handleClearAll}>Удалить все</button>
        </div>
      </div>
    </div>
  );
}
