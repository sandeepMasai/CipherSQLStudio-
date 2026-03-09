export function SampleDataViewer({ schemaAndSample = {} }) {
  const tables = Object.entries(schemaAndSample);

  if (tables.length === 0) {
    return <p className="sample-data__empty">No table info available.</p>;
  }

  return (
    <div className="sample-data">
      {tables.map(([tableName, { schema = [], sample = [], error }]) => (
        <div key={tableName} className="sample-data__table">
          <h4 className="sample-data__table-name">{tableName}</h4>
          {error && <p className="sample-data__error">{error}</p>}
          {schema.length > 0 && (
            <p className="sample-data__schema">
              Columns: {schema.map((c) => `${c.column_name} (${c.data_type})`).join(', ')}
            </p>
          )}
          {sample.length > 0 && (
            <div className="sample-data__preview-wrapper">
              <table className="sample-data__preview">
                <thead>
                  <tr>
                    {Object.keys(sample[0]).map((k) => (
                      <th key={k}>{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sample.map((row, i) => (
                    <tr key={i}>
                      {Object.values(row).map((v, j) => (
                        <td key={j}>{v == null ? 'NULL' : String(v)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
