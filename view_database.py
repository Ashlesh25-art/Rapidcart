#!/usr/bin/env python3
"""
Database Viewer for InstaSmart - View all your stored data
"""

from app import app
from models import db, User, Order, OrderItem, OrderTracking, DeliveryPartner, UserAddress
from datetime import datetime

def view_all_data():
    """Display all data from the database in a nice format"""
    
    with app.app_context():
        print("="*80)
        print("🗃️  INSTASMART DATABASE CONTENTS")
        print("="*80)
        
        # Users
        users = User.query.all()
        print(f"\n👥 USERS ({len(users)} total):")
        print("-" * 50)
        for user in users:
            print(f"📱 Phone: {user.phone}")
            print(f"👤 Name: {user.name or 'Not set'}")
            print(f"📧 Email: {user.email or 'Not set'}")
            print(f"📅 Joined: {user.created_at.strftime('%Y-%m-%d %H:%M')}")
            print(f"✅ Active: {user.is_active}")
            print()
        
        # Orders
        orders = Order.query.order_by(Order.created_at.desc()).all()
        print(f"\n📦 ORDERS ({len(orders)} total):")
        print("-" * 50)
        for order in orders:
            print(f"🆔 Order ID: {order.id}")
            print(f"💰 Amount: ₹{order.final_amount}")
            print(f"📋 Status: {order.status}")
            print(f"📅 Created: {order.created_at.strftime('%Y-%m-%d %H:%M')}")
            print(f"📍 Address: {order.delivery_address.address_line1 if order.delivery_address else 'Not set'}")
            
            # Order items
            items = OrderItem.query.filter_by(order_id=order.id).all()
            if items:
                print(f"   🛍️ Items:")
                for item in items:
                    print(f"      • {item.quantity}x {item.product.name if item.product else f'Product ID {item.product_id}'} - ₹{item.total_amount}")
            print()
        
        # Delivery Partners
        partners = DeliveryPartner.query.all()
        print(f"\n🚴 DELIVERY PARTNERS ({len(partners)} total):")
        print("-" * 50)
        for partner in partners:
            print(f"👤 Name: {partner.name}")
            print(f"📱 Phone: {partner.phone}")
            print(f"🚲 Vehicle: {partner.vehicle_type}")
            print(f"⭐ Rating: {partner.rating}/5.0 ({partner.total_ratings} reviews)")
            print(f"📦 Deliveries: {partner.total_deliveries}")
            print(f"🟢 Available: {partner.is_available}")
            if partner.current_latitude and partner.current_longitude:
                print(f"📍 Location: {partner.current_latitude}, {partner.current_longitude}")
            print()
        
        # User Addresses
        addresses = UserAddress.query.all()
        print(f"\n🏠 USER ADDRESSES ({len(addresses)} total):")
        print("-" * 50)
        for addr in addresses:
            print(f"🏷️ Title: {addr.title}")
            print(f"📍 Address: {addr.address_line1}, {addr.city}, {addr.state} {addr.pin_code}")
            if addr.landmark:
                print(f"🗺️ Landmark: {addr.landmark}")
            print(f"⭐ Default: {addr.is_default}")
            print()
        
        # Order Tracking
        total_tracking = OrderTracking.query.count()
        print(f"\n📍 ORDER TRACKING ENTRIES: {total_tracking}")
        
        # Recent tracking updates
        recent_tracking = OrderTracking.query.order_by(OrderTracking.created_at.desc()).limit(5).all()
        if recent_tracking:
            print("Recent Updates:")
            for track in recent_tracking:
                print(f"   📦 Order {track.order_id}: {track.status} - {track.message}")
                print(f"      ⏰ {track.created_at.strftime('%Y-%m-%d %H:%M:%S')}")
        
        print("\n" + "="*80)
        print("✅ Database viewing completed!")
        print(f"🗄️ Database file: instasmart.db")
        print(f"📊 Total tables: 8")
        print("="*80)

if __name__ == "__main__":
    try:
        view_all_data()
    except Exception as e:
        print(f"❌ Error viewing database: {e}")
        print("💡 Make sure your Flask app is properly configured and the database exists.")