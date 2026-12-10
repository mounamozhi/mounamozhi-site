CREATE TABLE IF NOT EXISTS replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  text TEXT NOT NULL,
  handle TEXT,
  lang TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | picked | hidden
  created TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS replies_q ON replies (question, status);
