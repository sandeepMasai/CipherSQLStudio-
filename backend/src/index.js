import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectMongo } from './db/mongo.js';
import { authRouter } from './routes/auth.js';
import { assignmentsRouter } from './routes/assignments.js';
import { executeRouter } from './routes/execute.js';
import { hintsRouter } from './routes/hints.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/assignments', assignmentsRouter);
app.use('/api/execute', executeRouter);
app.use('/api/hints', hintsRouter);

app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

async function start() {
  try {
    await connectMongo();
    app.listen(PORT, () => {
      console.log(`CipherSQLStudio API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

start();
