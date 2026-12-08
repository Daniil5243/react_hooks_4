import { db } from '../config/database.js';

// Получение всех задач
export async function getTasks(req, res, next) {
  try {
    const [tasks] = await db.query(
      'SELECT id, text, done FROM tasks ORDER BY id'
    );
    res.json(tasks);
  } catch (error) {
    next(error);
  }
}

// Создание задачи
export async function createTask(req, res, next) {
  try {
    const { text, done = false } = req.body;

    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        message: 'Название задачи обязательно',
      });
    }

    const [result] = await db.execute(
      'INSERT INTO tasks (text, done) VALUES (?, ?)',
      [text.trim(), Boolean(done)]
    );

    const [tasks] = await db.execute(
      'SELECT id, text, done FROM tasks WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(tasks[0]);
  } catch (error) {
    next(error);
  }
}

// Обновление задачи
export async function updateTask(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { text, done } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: 'Некорректный ID задачи',
      });
    }

    const fields = [];
    const values = [];

    if (text !== undefined) {
      if (typeof text !== 'string' || !text.trim()) {
        return res.status(400).json({
          message: 'Название задачи не может быть пустым',
        });
      }
      fields.push('text = ?');
      values.push(text.trim());
    }

    if (done !== undefined) {
      if (typeof done !== 'boolean') {
        return res.status(400).json({
          message: 'Некорректный статус задачи',
        });
      }
      fields.push('done = ?');
      values.push(done);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        message: 'Нет данных для обновления',
      });
    }

    values.push(id);

    const [result] = await db.execute(
      `UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      const [existing] = await db.execute(
        'SELECT id FROM tasks WHERE id = ?',
        [id]
      );

      if (existing.length === 0) {
        return res.status(404).json({
          message: 'Задача не найдена',
        });
      }
    }

    const [tasks] = await db.execute(
      'SELECT id, text, done FROM tasks WHERE id = ?',
      [id]
    );

    res.json(tasks[0]);
  } catch (error) {
    next(error);
  }
}

// Удаление задачи
export async function deleteTask(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: 'Некорректный ID задачи',
      });
    }

    const [result] = await db.execute(
      'DELETE FROM tasks WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Задача не найдена',
      });
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
