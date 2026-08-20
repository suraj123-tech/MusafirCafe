import sqlite3

db = sqlite3.connect("database/musafircafe.db")
cursor = db.cursor()

print("\n=== TABLES ===")

tables = cursor.execute(
    "SELECT name FROM sqlite_master WHERE type='table'"
).fetchall()

print(tables)


print("\n=== USERS TABLE ===")

try:
    columns = cursor.execute(
        "PRAGMA table_info(users)"
    ).fetchall()

    print(columns)

except Exception as e:
    print("Users table error:", e)


print("\n=== USERS DATA ===")

try:
    users = cursor.execute(
        "SELECT * FROM users"
    ).fetchall()

    for user in users:
        print(user)

    if not users:
        print("NO USERS FOUND")

except Exception as e:
    print("Users data error:", e)


db.close()