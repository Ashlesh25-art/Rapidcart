# InstaSmart Database Setup Guide

## Option 1: PostgreSQL (Recommended for Production)

### Windows Installation:
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer and set password as: `password123`
3. Make sure to remember the port (default: 5432)
4. Add PostgreSQL to your PATH environment variable

### Quick Setup Commands:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE instasmart_db;

# Create user (optional)
CREATE USER instasmart_user WITH PASSWORD 'password123';
GRANT ALL PRIVILEGES ON DATABASE instasmart_db TO instasmart_user;

# Exit PostgreSQL
\q
```

### Environment Variables (already configured in .env):
```
DATABASE_URL=postgresql://postgres:password123@localhost:5432/instasmart_db
```

## Option 2: MySQL/MariaDB

### Windows Installation:
1. Download MySQL from: https://dev.mysql.com/downloads/installer/
2. Install MySQL Server and MySQL Workbench
3. Set root password as: `password123`

### Setup Commands:
```sql
CREATE DATABASE instasmart_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'instasmart'@'localhost' IDENTIFIED BY 'password123';
GRANT ALL PRIVILEGES ON instasmart_db.* TO 'instasmart'@'localhost';
FLUSH PRIVILEGES;
```

### Update .env for MySQL:
```
DATABASE_URL=mysql+pymysql://instasmart:password123@localhost:3306/instasmart_db
```

## Option 3: SQLServer (Microsoft)

### Windows Installation:
1. Download SQL Server Express
2. Install SQL Server Management Studio (SSMS)

### Update .env for SQL Server:
```
DATABASE_URL=mssql+pyodbc://sa:password123@localhost:1433/instasmart_db?driver=ODBC+Driver+17+for+SQL+Server
```

## Option 4: Keep SQLite (Simple Development)

### No installation needed - just update .env:
```
DATABASE_URL=sqlite:///instasmart.db
```

## Quick Test Commands

### Test Database Connection:
```bash
# Windows PowerShell
python -c "from app import app, db; app.app_context().push(); db.create_all(); print('✅ Database connected successfully!')"
```

### Initialize Database:
```bash
curl -X POST http://localhost:8000/api/init-db
```

## Production Recommendations

### PostgreSQL Advantages:
- ✅ Handles thousands of concurrent users
- ✅ ACID compliance and data integrity  
- ✅ Advanced indexing and query optimization
- ✅ JSON support for flexible data storage
- ✅ Built-in replication and backup tools
- ✅ Used by major companies (Instagram, Uber, Netflix)

### For InstaSmart Grocery Delivery:
- **User management:** Fast lookups and authentication
- **Order processing:** Reliable transaction handling  
- **Real-time tracking:** Efficient location updates
- **Analytics:** Complex queries for business insights
- **Scale:** Handle 10,000+ orders/day easily

Choose PostgreSQL for best performance and scalability! 🚀