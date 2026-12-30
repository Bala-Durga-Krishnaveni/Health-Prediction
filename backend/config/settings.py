import os
from urllib.parse import quote_plus
from dotenv import load_dotenv

load_dotenv()

_database_url = os.getenv("DATABASE_URL")
if _database_url:
    if _database_url.startswith("postgres://"):
        _database_url = _database_url.replace("postgres://", "postgresql+psycopg2://", 1)
    elif _database_url.startswith("postgresql://"):
        _database_url = _database_url.replace("postgresql://", "postgresql+psycopg2://", 1)
    SQLALCHEMY_DATABASE_URI = _database_url
else:
    _user = quote_plus(os.getenv("DB_USER", ""))
    _password = quote_plus(os.getenv("DB_PASSWORD", ""))
    _host = os.getenv("DB_HOST", "localhost")
    _port = os.getenv("DB_PORT", "5432")
    _name = os.getenv("DB_NAME", "postgres")
    _sslmode = os.getenv("DB_SSLMODE")
    SQLALCHEMY_DATABASE_URI = f"postgresql+psycopg2://{_user}:{_password}@{_host}:{_port}/{_name}"
    if _sslmode:
        SQLALCHEMY_DATABASE_URI = f"{SQLALCHEMY_DATABASE_URI}?sslmode={_sslmode}"
    elif "supabase.co" in _host or "supabase.com" in _host:
        SQLALCHEMY_DATABASE_URI = f"{SQLALCHEMY_DATABASE_URI}?sslmode=require"

SQLALCHEMY_TRACK_MODIFICATIONS = False
