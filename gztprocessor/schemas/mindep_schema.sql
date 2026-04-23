CREATE TABLE IF NOT EXISTS ministry (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    gazette_number TEXT NOT NULL,
    date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS department (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    ministry_id INTEGER NOT NULL,
    position INTEGER NOT NULL,
    gazette_number TEXT NOT NULL,
    date TEXT NOT NULL,
    FOREIGN KEY(ministry_id) REFERENCES ministry(id)
);
