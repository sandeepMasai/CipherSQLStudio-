/**
 * Seed MongoDB with sample assignments.
 * Run after MongoDB is up: node scripts/seed-assignments.js
 * Ensure PostgreSQL has the corresponding tables (see scripts/init-sandbox.sql).
 */
import 'dotenv/config';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = process.env.MONGODB_DB || 'cipher_sql_studio';

const assignments = [
  {
    order: 1,
    title: 'List All Employees',
    description: 'Write a basic SELECT query to fetch all columns from the employees table.',
    difficulty: 'easy',
    dueDate: '2025-03-15',
    tableNames: ['employees'],
    question: 'Write a SQL query to return all columns and all rows from the table named `employees`. Use SELECT * to retrieve every column.',
  },
  {
    order: 2,
    title: 'Filter by Department',
    description: 'Filter employees belonging to a specific department.',
    difficulty: 'easy',
    dueDate: '2025-03-18',
    tableNames: ['employees'],
    question: 'Write a query to list all employees who work in the "Engineering" department. The table `employees` has columns: id, name, department, salary. Return all columns for matching rows.',
  },
  {
    order: 3,
    title: 'Total Salary by Department',
    description: 'Use aggregation to sum salary per department.',
    difficulty: 'medium',
    dueDate: '2025-03-22',
    tableNames: ['employees'],
    question: 'Using the `employees` table (id, name, department, salary), write a query that returns each department name and the total salary paid in that department. Group by department and use an aggregate function for the total.',
  },
  {
    order: 4,
    title: 'Orders with Customer Names',
    description: 'Join orders and customers to show customer names.',
    difficulty: 'medium',
    dueDate: '2025-03-25',
    tableNames: ['customers', 'orders'],
    question: 'We have two tables: `customers` (id, name, email) and `orders` (id, customer_id, product, amount, order_date). Write a query that returns order id, product, amount, order_date, and the customer name for each order. Join the two tables on the appropriate column.',
  },
];

async function seed() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);
    const coll = db.collection('assignments');
    await coll.deleteMany({});
    const result = await coll.insertMany(assignments);
    console.log('Inserted', result.insertedCount, 'assignments');
  } finally {
    await client.close();
  }
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
