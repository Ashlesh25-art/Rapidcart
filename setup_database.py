#!/usr/bin/env python3
"""
Database Setup and Migration Script for InstaSmart
Supports PostgreSQL, MySQL, SQLServer, and SQLite
"""

import os
import sys
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from models import db, User, Order, OrderItem, OrderTracking, DeliveryPartner, UserAddress, Product, Category

# Load environment variables
load_dotenv()

def test_database_connection(database_url):
    """Test if database connection is working"""
    try:
        engine = create_engine(database_url)
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1")).scalar()
            return True, "Connection successful"
    except Exception as e:
        return False, str(e)

def setup_postgresql():
    """Setup PostgreSQL database"""
    print("🐘 Setting up PostgreSQL...")
    
    # Test connection
    database_url = os.getenv('DATABASE_URL')
    if not database_url or 'postgresql' not in database_url:
        print("❌ PostgreSQL DATABASE_URL not found in .env file")
        return False
    
    success, message = test_database_connection(database_url)
    if success:
        print("✅ PostgreSQL connection successful")
        return True
    else:
        print(f"❌ PostgreSQL connection failed: {message}")
        print("\n📋 Setup Instructions:")
        print("1. Install PostgreSQL: https://www.postgresql.org/download/")
        print("2. Create database: CREATE DATABASE instasmart_db;")
        print("3. Update .env with correct credentials")
        return False

def setup_mysql():
    """Setup MySQL database"""
    print("🐬 Setting up MySQL...")
    
    # Install MySQL connector if needed
    try:
        import pymysql
    except ImportError:
        print("Installing MySQL connector...")
        os.system("pip install pymysql")
    
    mysql_url = "mysql+pymysql://instasmart:password123@localhost:3306/instasmart_db"
    success, message = test_database_connection(mysql_url)
    
    if success:
        print("✅ MySQL connection successful")
        # Update .env file
        update_env_database_url(mysql_url)
        return True
    else:
        print(f"❌ MySQL connection failed: {message}")
        print("\n📋 Setup Instructions:")
        print("1. Install MySQL: https://dev.mysql.com/downloads/installer/")
        print("2. Create database and user:")
        print("   CREATE DATABASE instasmart_db;")
        print("   CREATE USER 'instasmart'@'localhost' IDENTIFIED BY 'password123';")
        print("   GRANT ALL PRIVILEGES ON instasmart_db.* TO 'instasmart'@'localhost';")
        return False

def setup_sqlite():
    """Setup SQLite database (fallback)"""
    print("📁 Setting up SQLite...")
    
    sqlite_url = "sqlite:///instasmart.db"
    success, message = test_database_connection(sqlite_url)
    
    if success:
        print("✅ SQLite setup successful")
        update_env_database_url(sqlite_url)
        return True
    else:
        print(f"❌ SQLite setup failed: {message}")
        return False

def update_env_database_url(database_url):
    """Update DATABASE_URL in .env file"""
    try:
        with open('.env', 'r') as f:
            lines = f.readlines()
        
        # Update DATABASE_URL line
        updated = False
        for i, line in enumerate(lines):
            if line.startswith('DATABASE_URL='):
                lines[i] = f'DATABASE_URL={database_url}\n'
                updated = True
                break
        
        # Add DATABASE_URL if not found
        if not updated:
            lines.append(f'\nDATABASE_URL={database_url}\n')
        
        with open('.env', 'w') as f:
            f.writelines(lines)
        
        print(f"✅ Updated .env with DATABASE_URL: {database_url}")
    except Exception as e:
        print(f"❌ Failed to update .env: {e}")

def create_tables():
    """Create all database tables"""
    try:
        from app import app
        
        with app.app_context():
            db.create_all()
            print("✅ All database tables created successfully")
            
            # Add sample delivery partners
            if not DeliveryPartner.query.first():
                partners = [
                    DeliveryPartner(
                        name='Rajesh Kumar', 
                        phone='+919876543210', 
                        vehicle_type='bike', 
                        rating=4.8, 
                        total_deliveries=250,
                        current_latitude=28.7041, 
                        current_longitude=77.1025
                    ),
                    DeliveryPartner(
                        name='Amit Singh', 
                        phone='+919876543211', 
                        vehicle_type='bike', 
                        rating=4.6, 
                        total_deliveries=180,
                        current_latitude=28.7041, 
                        current_longitude=77.1025
                    ),
                    DeliveryPartner(
                        name='Priya Sharma', 
                        phone='+919876543212', 
                        vehicle_type='bicycle', 
                        rating=4.9, 
                        total_deliveries=320,
                        current_latitude=28.7041, 
                        current_longitude=77.1025
                    )
                ]
                
                for partner in partners:
                    db.session.add(partner)
                
                db.session.commit()
                print("✅ Sample delivery partners added")
            
            return True
    except Exception as e:
        print(f"❌ Failed to create tables: {e}")
        return False

def main():
    """Main setup function"""
    print("🚀 InstaSmart Database Setup")
    print("=" * 40)
    
    if len(sys.argv) > 1:
        db_type = sys.argv[1].lower()
    else:
        print("Available database options:")
        print("1. postgresql (Recommended)")
        print("2. mysql")
        print("3. sqlite (Development only)")
        print("\nUsage: python setup_database.py [postgresql|mysql|sqlite]")
        print("Or run without arguments for auto-detection")
        print()
        
        # Auto-detect based on .env
        database_url = os.getenv('DATABASE_URL', '')
        if 'postgresql' in database_url:
            db_type = 'postgresql'
        elif 'mysql' in database_url:
            db_type = 'mysql'
        else:
            db_type = 'sqlite'
    
    print(f"Setting up {db_type.upper()} database...")
    
    # Setup based on database type
    setup_success = False
    if db_type == 'postgresql':
        setup_success = setup_postgresql()
    elif db_type == 'mysql':
        setup_success = setup_mysql()
    elif db_type == 'sqlite':
        setup_success = setup_sqlite()
    else:
        print(f"❌ Unsupported database type: {db_type}")
        sys.exit(1)
    
    if not setup_success:
        print(f"\n❌ {db_type.upper()} setup failed")
        print("🔄 Falling back to SQLite...")
        setup_success = setup_sqlite()
    
    if setup_success:
        print(f"\n✅ {db_type.upper()} database setup completed")
        print("📊 Creating database tables...")
        
        if create_tables():
            print("\n🎉 Database setup completed successfully!")
            print("🚀 You can now start your application:")
            print("   python app.py")
        else:
            print("\n❌ Failed to create database tables")
            print("💡 Try running: python -c \"from app import app, db; app.app_context().push(); db.create_all()\"")
    else:
        print("\n❌ Database setup failed completely")
        print("💡 Please check your database installation and credentials")

if __name__ == "__main__":
    main()