import React, { useEffect, useMemo, useState } from 'react';

const API_URL = 'https://localhost:7009/api/Weather';

// Tolerate different casing / naming from the backend.
const pick = (o, keys) => {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null) return o[k];
  return undefined;
};

const normalize = (r) => ({
  date: pick(r, ['date', 'Date']),
  min: pick(r, ['minTemp', 'minTemperature', 'temperatureMin', 'minTemperatureC', 'min', 'temperatureC']),
  max: pick(r, ['maxTemp', 'maxTemperature', 'temperatureMax', 'maxTemperatureC', 'max']),
  precip: pick(r, ['precipitation', 'precip', 'precipitationMm', 'rain']),
  raw: r,
});

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');
const fmt = (v) => (v === undefined ? '-' : v);

const columns = [
  { key: 'date', label: 'Date' },
  { key: 'min', label: 'Min temp' },
  { key: 'max', label: 'Max temp' },
  { key: 'precip', label: 'Precipitation' },
];

export default function App() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sort, setSort] = useState({ key: 'date', dir: 'asc' });
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_URL, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`Server returned ${res.status} ${res.statusText}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Unexpected response format (expected a list).');
      setRows(data.map(normalize));
    } catch (e) {
      setError(`Failed to load weather data: ${e.message}. Check that the API is running and allows CORS.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const sorted = useMemo(() => {
    const { key, dir } = sort;
    const f = dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = key === 'date' ? new Date(a.date) : a[key];
      const y = key === 'date' ? new Date(b.date) : b[key];
      return (x > y ? 1 : x < y ? -1 : 0) * f;
    });
  }, [rows, sort]);

  const toggleSort = (key) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: 800, margin: '2rem auto' }}>
      <h1>Weather</h1>

      {loading && <p>Loading weather data…</p>}

      {error && (
        <div role="alert" style={{ background: '#fdecea', color: '#b71c1c', padding: 12, marginBottom: 12 }}>
          {error} <button onClick={load}>Retry</button>
        </div>
      )}

      {!loading && !error && rows.length === 0 && <p>No data available.</p>}

      {!loading && !error && rows.length > 0 && (
        <>
          <p>Click a column header to sort; click a row for details.</p>
          <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c.key} onClick={() => toggleSort(c.key)} style={{ cursor: 'pointer' }}>
                    {c.label} {sort.key === c.key ? (sort.dir === 'asc' ? '▲' : '▼') : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, i) => (
                <tr
                  key={i}
                  onClick={() => setSelected(r)}
                  style={{ cursor: 'pointer', background: selected === r ? '#e3f2fd' : undefined }}
                >
                  <td>{fmtDate(r.date)}</td>
                  <td>{fmt(r.min)}</td>
                  <td>{fmt(r.max)}</td>
                  <td>{fmt(r.precip)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {selected && (
            <div style={{ marginTop: 16, padding: 12, border: '1px solid #999' }}>
              <h3>Details for {fmtDate(selected.date)}</h3>
              <pre>{JSON.stringify(selected.raw, null, 2)}</pre>
              <button onClick={() => setSelected(null)}>Close</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
