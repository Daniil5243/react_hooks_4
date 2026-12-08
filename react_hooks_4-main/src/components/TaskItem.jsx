import { memo } from 'react';

export const TaskItem = memo(function TaskItem({ task, onToggle, onRemove, onRename }) {
  console.log('Рисуем задачу:', task.text);

  const handleEditClick = () => {
    const newText = prompt('Изменить текст задачи:', task.text);
    if (newText && newText.trim() !== '') {
      onRename(task.id, newText.trim());
    }
  };

  return (
    <li className={task.done ? 'done' : ''}>
      <input 
        type="checkbox" 
        checked={task.done} 
        onChange={() => onToggle(task.id)} 
      />
      <span>{task.text}</span>
      <button onClick={handleEditClick} style={{ marginLeft: '10px', backgroundColor: '#e5e7eb', color: '#000' }}>
        ✏️
      </button>
      <button onClick={() => onRemove(task.id)}>×</button>
    </li>
  );
});
