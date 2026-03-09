import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAssignment, executeQuery, getHint } from '../api/client';
import { SQLEditor } from '../components/SQLEditor';
import { ResultsTable } from '../components/ResultsTable';
import { SampleDataViewer } from '../components/SampleDataViewer';
import '../styles/pages/_assignment-attempt.scss';

export function AssignmentAttempt() {
  const { id } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sql, setSql] = useState('SELECT * FROM ');
  const [result, setResult] = useState(null);
  const [executing, setExecuting] = useState(false);
  const [hint, setHint] = useState(null);
  const [hintLoading, setHintLoading] = useState(false);

  const loadAssignment = useCallback(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    getAssignment(id)
      .then((data) => {
        setAssignment(data);
        setSql(data.tableNames?.length ? `SELECT * FROM ${data.tableNames[0]} LIMIT 10` : '');
        setResult(null);
        setHint(null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    loadAssignment();
  }, [loadAssignment]);

  const handleExecute = () => {
    if (!sql.trim()) return;
    setExecuting(true);
    setResult(null);
    executeQuery(sql)
      .then((data) => setResult({ type: 'success', ...data }))
      .catch((e) => setResult({ type: 'error', error: e.message }))
      .finally(() => setExecuting(false));
  };

  const handleGetHint = () => {
    if (!assignment) return;
    setHintLoading(true);
    setHint(null);
    const tableInfo = assignment.schemaAndSample
      ? Object.fromEntries(
          Object.entries(assignment.schemaAndSample).map(([t, v]) => [
            t,
            { schema: v.schema, sampleRowCount: (v.sample || []).length },
          ])
        )
      : {};
    getHint(assignment.question, tableInfo, sql.trim() || undefined)
      .then((data) => setHint(data.hint))
      .catch((e) => setHint('Could not fetch hint: ' + e.message))
      .finally(() => setHintLoading(false));
  };

  if (loading) {
    return (
      <div className="attempt attempt--loading">
        <p className="attempt__message">Loading assignment…</p>
      </div>
    );
  }

  if (error || !assignment) {
    return (
      <div className="attempt attempt--error">
        <p className="attempt__message attempt__message--error">{error || 'Assignment not found'}</p>
        <Link to="/" className="attempt__back">← Back to assignments</Link>
      </div>
    );
  }

  return (
    <div className="attempt">
      <div className="attempt__nav">
        <Link to="/" className="attempt__back">← Back to assignments</Link>
        <h2 className="attempt__title">{assignment.title}</h2>
        {assignment.dueDate && (
          <p className="attempt__due">
            Due: {new Date(assignment.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        )}
      </div>

      <section className="attempt__section attempt__section--question card">
        <h3 className="card__heading">Question</h3>
        <div className="card__body attempt__question-text">{assignment.question}</div>
      </section>

      <section className="attempt__section attempt__section--sample card">
        <h3 className="card__heading">Sample data & schema</h3>
        <div className="card__body">
          <SampleDataViewer schemaAndSample={assignment.schemaAndSample} />
        </div>
      </section>

      <section className="attempt__section attempt__section--editor card">
        <h3 className="card__heading">SQL Editor</h3>
        <div className="card__body">
          <SQLEditor value={sql} onChange={setSql} />
          <div className="attempt__actions">
            <button
              type="button"
              className="attempt__btn attempt__btn--primary"
              onClick={handleExecute}
              disabled={executing}
              aria-busy={executing}
            >
              {executing ? 'Running…' : 'Execute query'}
            </button>
            <button
              type="button"
              className="attempt__btn attempt__btn--secondary"
              onClick={handleGetHint}
              disabled={hintLoading}
              aria-busy={hintLoading}
            >
              {hintLoading ? 'Getting hint…' : 'Get hint'}
            </button>
          </div>
        </div>
      </section>

      {hint && (
        <section className="attempt__section attempt__section--hint card card--hint">
          <h3 className="card__heading">Hint</h3>
          <div className="card__body">{hint}</div>
        </section>
      )}

      <section className="attempt__section attempt__section--results card">
        <h3 className="card__heading">Results</h3>
        <div className="card__body">
          {result?.type === 'success' && (
            <ResultsTable rows={result.rows} columns={result.columns} />
          )}
          {result?.type === 'error' && (
            <div className="attempt__error">{result.error}</div>
          )}
          {!result && (
            <p className="attempt__muted">Run a query to see results here.</p>
          )}
        </div>
      </section>
    </div>
  );
}
