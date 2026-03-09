import { Router } from 'express';
import { query } from '../db/postgres.js';
import { validateQuery } from '../utils/queryValidator.js';

export const executeRouter = Router();

executeRouter.post('/', async (req, res, next) => {
  try {
    const { sql } = req.body;
    if (!sql) {
      return res.status(400).json({ error: 'Missing sql in request body.' });
    }

    const validation = validateQuery(sql);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const result = await query(sql);
    res.json({
      rows: result.rows,
      rowCount: result.rowCount,
      columns: result.fields ? result.fields.map((f) => ({ name: f.name, type: f.dataTypeID })) : [],
    });
  } catch (err) {
    res.status(400).json({
      error: err.message || 'Query execution failed',
      detail: err.detail,
    });
  }
});
