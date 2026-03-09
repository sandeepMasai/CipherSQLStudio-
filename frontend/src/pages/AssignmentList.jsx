import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAssignments } from '../api/client';
import '../styles/pages/_assignment-list.scss';

const DIFFICULTY_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

function formatDueDate(isoDate) {
  if (!isoDate) return null;
  try {
    const d = new Date(isoDate);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return isoDate;
  }
}

export function AssignmentList() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getAssignments()
      .then(setAssignments)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="assignment-list assignment-list--loading">
        <p className="assignment-list__message">Loading assignments…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="assignment-list assignment-list--error">
        <p className="assignment-list__message assignment-list__message--error">{error}</p>
      </div>
    );
  }

  return (
    <div className="assignment-list">
      <h2 className="assignment-list__heading">SQL Assignments</h2>
      <p className="assignment-list__subtitle">Choose an assignment to practice your SQL skills.</p>

      <ul className="assignment-list__grid">
        {assignments.map((a) => (
          <li key={a.id} className="assignment-list__item">
            <Link to={`/assignment/${a.id}`} className="assignment-card">
              <span className={`assignment-card__badge assignment-card__badge--${a.difficulty}`}>
                {DIFFICULTY_LABELS[a.difficulty] || a.difficulty}
              </span>
              <h3 className="assignment-card__title">{a.title}</h3>
              <p className="assignment-card__description">{a.description}</p>
              {a.dueDate && (
                <p className="assignment-card__due">Due: {formatDueDate(a.dueDate)}</p>
              )}
            </Link>
          </li>
        ))}
      </ul>

      {assignments.length === 0 && (
        <p className="assignment-list__message">No assignments available yet.</p>
      )}
    </div>
  );
}
