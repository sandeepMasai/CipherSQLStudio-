import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectMongo, getDb } from '../db/mongo.js';

export const authRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const SALT_ROUNDS = 10;

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

authRouter.post('/signup', async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const trimmedEmail = String(email).trim().toLowerCase();
    const trimmedName = (name && String(name).trim()) || trimmedEmail.split('@')[0];
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    await connectMongo();
    const db = getDb();
    const users = db.collection('users');
    const existing = await users.findOne({ email: trimmedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const { insertedId } = await users.insertOne({
      email: trimmedEmail,
      passwordHash,
      name: trimmedName,
      createdAt: new Date(),
    });

    const token = signToken({ userId: insertedId.toString(), email: trimmedEmail });
    res.status(201).json({
      token,
      user: { id: insertedId.toString(), email: trimmedEmail, name: trimmedName },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const trimmedEmail = String(email).trim().toLowerCase();

    await connectMongo();
    const db = getDb();
    const user = await db.collection('users').findOne({ email: trimmedEmail });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken({ userId: user._id.toString(), email: user.email });
    res.json({
      token,
      user: { id: user._id.toString(), email: user.email, name: user.name || user.email.split('@')[0] },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Not authenticated.' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    await connectMongo();
    const db = getDb();
    const { ObjectId } = await import('mongodb');
    const user = await db.collection('users').findOne(
      { _id: new ObjectId(decoded.userId) },
      { projection: { passwordHash: 0 } }
    );
    if (!user) {
      return res.status(401).json({ error: 'User not found.' });
    }
    res.json({
      user: { id: user._id.toString(), email: user.email, name: user.name || user.email.split('@')[0] },
    });
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token.' });
    }
    next(err);
  }
});
