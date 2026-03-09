export function ResultsTable({ rows = [], columns = [] }) {
  const colNames = columns.length ? columns.map((c) => c.name) : rows[0] ? Object.keys(rows[0]) : [];

  return (
    <div className="results-table-wrapper">
      <table className="results-table">
        <thead>
          <tr>
            {colNames.map((name) => (
              <th key={name} className="results-table__th">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="results-table__tr">
              {colNames.map((col) => (
                <td key={col} className="results-table__td">
                  {row[col] == null ? 'NULL' : String(row[col])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="results-table__meta">
        {rows.length} row{rows.length !== 1 ? 's' : ''} returned
      </p>
    </div>
  );
}
