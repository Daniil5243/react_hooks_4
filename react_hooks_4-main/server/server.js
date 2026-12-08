import express from 'express';
import cors from 'cors';
import { db } from './config/database.js';
import tasksRoutes from './routes/tasksRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/tasks', tasksRoutes);

app.get('/api/health', async (req, res, next) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({
    message: 'Внутренняя ошибка сервера',
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});
