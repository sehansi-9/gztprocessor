import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()
DB_URL = os.getenv("DB_URL")

conn = psycopg2.connect(DB_URL)
cur = conn.cursor()
cur.execute("SELECT * FROM transactions")
rows = cur.fetchall()
print(f"Found {len(rows)} transactions.")
for row in rows:
    print(row)
conn.close()
