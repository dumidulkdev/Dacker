import sqlite3
from passlib.context import CryptContext

from .settings import settings

# Use PBKDF2 to avoid bcrypt backend issues in minimal images.
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


def _connect():
    return sqlite3.connect(settings.db_path, check_same_thread=False)


def init_db():
    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                username TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL,
                force_change INTEGER NOT NULL DEFAULT 1
            )
            """
        )
        conn.commit()
        cur = conn.execute("SELECT username FROM users WHERE username = ?", ("admin",))
        row = cur.fetchone()
        if row is None:
            password_hash = pwd_context.hash("admin")
            conn.execute(
                "INSERT INTO users (username, password_hash, force_change) VALUES (?, ?, ?)",
                ("admin", password_hash, 1),
            )
            conn.commit()


def get_user(username: str):
    with _connect() as conn:
        cur = conn.execute(
            "SELECT username, password_hash, force_change FROM users WHERE username = ?",
            (username,),
        )
        row = cur.fetchone()
        if row is None:
            return None
        return {"username": row[0], "password_hash": row[1], "force_change": bool(row[2])}


def verify_user(username: str, password: str):
    user = get_user(username)
    if not user:
        return None
    if not pwd_context.verify(password, user["password_hash"]):
        return None
    return user


def update_password(username: str, new_password: str):
    password_hash = pwd_context.hash(new_password)
    with _connect() as conn:
        conn.execute(
            "UPDATE users SET password_hash = ?, force_change = 0 WHERE username = ?",
            (password_hash, username),
        )
        conn.commit()
