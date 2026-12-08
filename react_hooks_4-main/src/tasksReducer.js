export function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'set':
      return action.tasks;
    case 'add':
      return [...tasks, action.task];
    case 'toggle':
      return tasks.map((t) =>
        t.id === action.id ? { ...t, done: !t.done } : t
      );
    case 'remove':
      return tasks.filter((t) => t.id !== action.id);
    case 'rename':
      return tasks.map((t) =>
        t.id === action.id ? { ...t, text: action.text } : t
      );
    case 'clearDone':
      return tasks.filter((t) => !t.done);
    case 'addMany':
      return [...tasks, ...action.tasks];
    case 'clearAll':
      return [];
    default:
      return tasks;
  }
}
