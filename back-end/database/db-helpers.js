// Helper functions to make better-sqlite3 work with async/await pattern
// better-sqlite3 is synchronous, but we wrap it to maintain async compatibility

export const dbRun = (db, query, params = []) => {
  try {
    const stmt = db.prepare(query);
    const result = stmt.run(...params);
    return {
      lastID: result.lastInsertRowid,
      changes: result.changes
    };
  } catch (error) {
    throw error;
  }
};

export const dbGet = (db, query, params = []) => {
  try {
    const stmt = db.prepare(query);
    return stmt.get(...params) || null;
  } catch (error) {
    throw error;
  }
};

export const dbAll = (db, query, params = []) => {
  try {
    const stmt = db.prepare(query);
    return stmt.all(...params);
  } catch (error) {
    throw error;
  }
};

