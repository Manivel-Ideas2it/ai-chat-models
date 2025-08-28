# PostgreSQL Database Setup Guide

## Option 1: PostgreSQL (Production Ready)

### 1. Install PostgreSQL

#### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

#### macOS (using Homebrew):
```bash
brew install postgresql
brew services start postgresql
```

#### Windows:
Download and install from: https://www.postgresql.org/download/windows/

### 2. Start PostgreSQL Service

#### Ubuntu/Debian:
```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### macOS:
```bash
brew services start postgresql
```

### 3. Create Database and User

```bash
# Switch to postgres user
sudo -u postgres psql

# Create database
CREATE DATABASE aifiesta;

# Create user (replace 'your_password' with a secure password)
CREATE USER aifiesta_user WITH PASSWORD 'your_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE aifiesta TO aifiesta_user;

# Exit psql
\q
```

### 4. Update Environment Variables

Edit the `.env` file:
```env
DATABASE_URL=postgresql://aifiesta_user:your_password@localhost:5432/aifiesta
```

### 5. Run Database Migrations

```bash
# Create initial migration
alembic revision --autogenerate -m "Initial database schema"

# Apply migration
alembic upgrade head
```

## Option 2: SQLite (Development - No Setup Required)

For quick development, you can use SQLite which doesn't require any setup:

### 1. Update Database Configuration

Edit `database.py`:
```python
# Change the default DATABASE_URL to SQLite
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "sqlite:///./aifiesta.db"  # SQLite file in current directory
)
```

### 2. Update Alembic Configuration

Edit `alembic.ini`:
```ini
sqlalchemy.url = sqlite:///./aifiesta.db
```

### 3. Run Migrations

```bash
# Create initial migration
alembic revision --autogenerate -m "Initial database schema"

# Apply migration
alembic upgrade head
```

## Option 3: Docker PostgreSQL (Recommended for Development)

### 1. Create Docker Compose File

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: aifiesta
      POSTGRES_USER: aifiesta_user
      POSTGRES_PASSWORD: aifiesta_password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### 2. Start PostgreSQL Container

```bash
docker-compose up -d
```

### 3. Update Environment Variables

Edit the `.env` file:
```env
DATABASE_URL=postgresql://aifiesta_user:aifiesta_password@localhost:5432/aifiesta
```

### 4. Run Migrations

```bash
alembic revision --autogenerate -m "Initial database schema"
alembic upgrade head
```

## Testing the Database Connection

After setup, test the connection:

```bash
# Test with Python
python -c "
from database import engine
from models import Base
Base.metadata.create_all(bind=engine)
print('Database connection successful!')
"
```

## Troubleshooting

### Common Issues:

1. **Connection Refused**: PostgreSQL service not running
   ```bash
   sudo systemctl status postgresql
   sudo systemctl start postgresql
   ```

2. **Authentication Failed**: Wrong password or user
   ```bash
   sudo -u postgres psql
   ALTER USER aifiesta_user PASSWORD 'new_password';
   ```

3. **Database Not Found**: Database not created
   ```bash
   sudo -u postgres createdb aifiesta
   ```

4. **Permission Denied**: User lacks privileges
   ```bash
   sudo -u postgres psql
   GRANT ALL PRIVILEGES ON DATABASE aifiesta TO aifiesta_user;
   ```

## Production Considerations

1. **Use Environment Variables**: Never hardcode database credentials
2. **Connection Pooling**: Configure connection pooling for production
3. **Backup Strategy**: Implement regular database backups
4. **SSL/TLS**: Use encrypted connections in production
5. **Monitoring**: Set up database monitoring and logging
