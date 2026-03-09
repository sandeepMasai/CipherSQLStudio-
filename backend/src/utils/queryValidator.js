/**
 * Validates and sanitizes user SQL for the sandbox.
 * Only allows a single SELECT (or WITH) statement.
 */
const FORBIDDEN_KEYWORDS = [
  'DROP', 'DELETE', 'INSERT', 'UPDATE', 'TRUNCATE', 'ALTER', 'CREATE',
  'GRANT', 'REVOKE', 'EXECUTE', 'COPY', 'VACUUM', 'DISCARD', 'LOCK',
];

export function validateQuery(sql) {
  if (!sql || typeof sql !== 'string') {
    return { valid: false, error: 'Query cannot be empty.' };
  }

  const trimmed = sql.trim();
  if (!trimmed) {
    return { valid: false, error: 'Query cannot be empty.' };
  }

  // Only one statement: no semicolon followed by more SQL
  const semicolonIndex = trimmed.indexOf(';');
  if (semicolonIndex !== -1 && trimmed.slice(semicolonIndex + 1).replace(/\s/g, '').length > 0) {
    return { valid: false, error: 'Only a single SQL statement is allowed.' };
  }

  const singleStatement = semicolonIndex !== -1 ? trimmed.slice(0, semicolonIndex) : trimmed;
  const normalized = singleStatement.replace(/\s+/g, ' ').trim();
  const upper = normalized.toUpperCase();

  if (!upper.startsWith('SELECT') && !upper.startsWith('WITH')) {
    return { valid: false, error: 'Only SELECT or WITH (CTE) queries are allowed.' };
  }

  for (const kw of FORBIDDEN_KEYWORDS) {
    const regex = new RegExp('\\b' + kw + '\\b', 'i');
    if (regex.test(normalized)) {
      return { valid: false, error: 'Query contains disallowed keyword: ' + kw + '.' };
    }
  }

  if (/\bFROM\s+pg_/i.test(normalized)) {
    return { valid: false, error: 'Access to system catalogs is not allowed.' };
  }

  return { valid: true };
}
