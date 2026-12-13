// A fake database for unit tests: no Neon, no network. Each route is [regex on the SQL, rows]
// (rows may be a function of the parameters, or an Error to throw). Every query is logged,
// so a test can check what was asked - for example that a tool never writes.
function fakeDb(routes = []) {
  const log = [];
  return {
    log,
    writes: () => log.filter((q) => /^\s*(INSERT|UPDATE|DELETE)\b/i.test(q.sql)),
    async query(sql, params = []) {
      log.push({ sql, params });
      for (const [re, out] of routes) {
        if (!re.test(sql)) continue;
        const rows = typeof out === "function" ? out(params, sql) : out;
        if (rows instanceof Error) throw rows;
        return { rows, rowCount: rows.length };
      }
      return { rows: [], rowCount: 0 };
    },
  };
}

// A database error with a Postgres code (42P01 = no such table, 42703 = no such column)
const pgError = (code) => Object.assign(new Error(`pg ${code}`), { code });

module.exports = { fakeDb, pgError };
