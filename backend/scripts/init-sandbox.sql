-- Run this in your PostgreSQL sandbox database (SANDBOX_DATABASE_URL)
-- to create sample tables for CipherSQLStudio assignments.

-- Assignment 1 & 2 & 3: employees
DROP TABLE IF EXISTS employees;
CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  department VARCHAR(50) NOT NULL,
  salary NUMERIC(10, 2) NOT NULL
);

INSERT INTO employees (name, department, salary) VALUES
  ('Alice Smith', 'Engineering', 95000),
  ('Bob Jones', 'Engineering', 88000),
  ('Carol White', 'Sales', 72000),
  ('David Brown', 'Engineering', 91000),
  ('Eve Davis', 'Marketing', 68000),
  ('Frank Miller', 'Sales', 75000);

-- Assignment 4: customers and orders
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  product VARCHAR(100) NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  order_date DATE NOT NULL
);

INSERT INTO customers (name, email) VALUES
  ('Acme Corp', 'acme@example.com'),
  ('Globex Inc', 'globex@example.com'),
  ('Initech', 'initech@example.com');

INSERT INTO orders (customer_id, product, amount, order_date) VALUES
  (1, 'Widget A', 199.99, '2024-01-15'),
  (1, 'Widget B', 299.99, '2024-02-20'),
  (2, 'Widget A', 199.99, '2024-03-10'),
  (3, 'Widget C', 449.00, '2024-01-25');
