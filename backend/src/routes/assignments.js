import { Router } from 'express';
import { connectMongo, getDb } from '../db/mongo.js';
import { getTableSchema, getTableSample } from '../db/postgres.js';

export const assignmentsRouter = Router();

assignmentsRouter.get('/', async (_req, res, next) => {
  try {
    await connectMongo();
    const db = getDb();
    const assignments = await db.collection('assignments').find({}).sort({ order: 1, _id: 1 }).toArray();
    res.json(assignments.map(({ _id, title, description, difficulty, dueDate, tableNames }) => ({
      id: _id.toString(),
      title,
      description,
      difficulty,
      dueDate: dueDate || null,
      tableNames: tableNames || [],
    })));
  } catch (err) {
    next(err);
  }
});

assignmentsRouter.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    await connectMongo();
    const db = getDb();
    const { ObjectId } = await import('mongodb');
    const assignment = await db.collection('assignments').findOne({ _id: new ObjectId(id) });
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    const tableNames = assignment.tableNames || [];
    const schemaAndSample = {};
    for (const tableName of tableNames) {
      try {
        const [schema, sample] = await Promise.all([
          getTableSchema(tableName),
          getTableSample(tableName),
        ]);
        schemaAndSample[tableName] = { schema, sample };
      } catch (e) {
        schemaAndSample[tableName] = { schema: [], sample: [], error: e.message };
      }
    }

    res.json({
      id: assignment._id.toString(),
      title: assignment.title,
      description: assignment.description,
      difficulty: assignment.difficulty,
      dueDate: assignment.dueDate || null,
      question: assignment.question,
      tableNames,
      schemaAndSample,
    });
  } catch (err) {
    next(err);
  }
});
