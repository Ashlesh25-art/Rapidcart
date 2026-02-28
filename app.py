from flask import Flask, request, jsonify
from flask_cors import CORS
from twilio.rest import Client
from dotenv import load_dotenv
import os
from datetime import datetime, timedelta
import random
from models import db, User, UserAddress, Order, OrderItem, OrderTracking, DeliveryPartner, Product, Category

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Database Configuration
database_url = os.getenv('DATABASE_URL')

# If no DATABASE_URL provided, fall back to SQLite
if not database_url:
    database_url = 'sqlite:///instasmart.db'
    print('⚠️  No DATABASE_URL found, using SQLite fallback')

app.config['SQLALCHEMY_DATABASE_URI'] = database_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
    'pool_recycle': 300,
    'pool_pre_ping': True,
}

# Initialize database
db.init_app(app)

print(f'📊 Database configured: {database_url.split("://")[0].upper()}')

# Initialize database and create tables
def init_database():
    """Initialize database with tables and sample data"""
    with app.app_context():
        db.create_all()
        
        # Check if categories exist, if not create them
        if Category.query.count() == 0:
            categories_data = [
                {'name': 'Fruits', 'slug': 'fruits', 'image_url': '/images/fruits.jpg'},
                {'name': 'Vegetables', 'slug': 'vegetables', 'image_url': '/images/vegetables.jpg'},
                {'name': 'Basic Items', 'slug': 'basic-items', 'image_url': '/images/basic.jpg'},
                {'name': 'Dairy', 'slug': 'dairy', 'image_url': '/images/dairy.jpg'},
                {'name': 'Bakery', 'slug': 'bakery', 'image_url': '/images/bakery.jpg'},
            ]
            
            for cat_data in categories_data:
                category = Category(**cat_data)
                db.session.add(category)
            
            db.session.commit()
            print('✅ Sample categories added to database')
        
        # Add sample products if none exist
        if Product.query.count() == 0:
            fruits_cat = Category.query.filter_by(slug='fruits').first()
            vegetables_cat = Category.query.filter_by(slug='vegetables').first()
            basic_cat = Category.query.filter_by(slug='basic-items').first()
            
            sample_products = [
                {'name': 'Fresh Apples', 'price': 150.0, 'unit': 'kg', 'category_id': fruits_cat.id, 'stock_quantity': 50, 'description': 'Fresh red apples', 'image_url': 'https://images.unsplash.com/photo-1567306301408-9b74779a11af?w=300'},
                {'name': 'Bananas', 'price': 60.0, 'unit': 'dozen', 'category_id': fruits_cat.id, 'stock_quantity': 100, 'description': 'Fresh yellow bananas', 'image_url': 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=300'},
                {'name': 'Tomatoes', 'price': 40.0, 'unit': 'kg', 'category_id': vegetables_cat.id, 'stock_quantity': 75, 'description': 'Fresh red tomatoes', 'image_url': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=300'},
                {'name': 'Rice', 'price': 80.0, 'unit': 'kg', 'category_id': basic_cat.id, 'stock_quantity': 200, 'description': 'Premium basmati rice', 'image_url': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300'},
                {'name': 'Oil', 'price': 120.0, 'unit': 'ltr', 'category_id': basic_cat.id, 'stock_quantity': 30, 'description': 'Cooking oil', 'image_url': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=300'},
            ]
            
            for prod_data in sample_products:
                product = Product(**prod_data)
                db.session.add(product)
            
            db.session.commit()
            print('✅ Sample products added to database')

# Twilio Configuration
ACCOUNT_SID = os.getenv('TWILIO_ACCOUNT_SID')
AUTH_TOKEN = os.getenv('TWILIO_AUTH_TOKEN')
TWILIO_PHONE = os.getenv('TWILIO_PHONE_NUMBER')

# Initialize Twilio client
twilio_client = None
if ACCOUNT_SID and AUTH_TOKEN and TWILIO_PHONE:
    if ACCOUNT_SID.startswith('AC') and len(ACCOUNT_SID) > 10:
        try:
            twilio_client = Client(ACCOUNT_SID, AUTH_TOKEN)
            print('✅ Twilio configured successfully')
        except Exception as e:
            print(f'⚠️  Twilio initialization failed: {str(e)}')
            print('⚠️  Using mock OTP mode.')
    else:
        print('⚠️  Invalid Twilio credentials. Using mock OTP mode.')
else:
    print('⚠️  Twilio credentials not configured. Using mock OTP mode.')

# In-memory OTP storage (use Redis in production)
otp_store = {}

# Mock data
products = [
    {'id': 1, 'name': 'Fresh Milk', 'price': 60, 'category': 'dairy', 'image': '/images/milk.jpg'},
    {'id': 2, 'name': 'Organic Eggs', 'price': 120, 'category': 'dairy', 'image': '/images/eggs.jpg'},
    {'id': 3, 'name': 'Brown Bread', 'price': 45, 'category': 'bakery', 'image': '/images/bread.jpg'},
    {'id': 4, 'name': 'Apples', 'price': 150, 'category': 'fruits', 'image': '/images/apples.jpg'},
]

categories = [
    {'id': 'dairy', 'name': 'Dairy', 'icon': '🥛'},
    {'id': 'bakery', 'name': 'Bakery', 'icon': '🍞'},
    {'id': 'fruits', 'name': 'Fruits', 'icon': '🍎'},
    {'id': 'vegetables', 'name': 'Vegetables', 'icon': '🥕'},
]

@app.route('/')
def home():
    return jsonify({'message': 'Rapidmart Python API Server is running!', 'status': 'OK'})

@app.route('/health')
def health():
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/api/products', methods=['GET'])
def get_products():
    """Get products from database for frontend"""
    try:
        products = Product.query.filter_by(is_available=True).all()  
        products_data = []
        
        for product in products:
            product_data = {
                'id': product.id,
                'name': product.name,
                'description': product.description,
                'price': product.price,
                'image_url': product.image_url,
                'category': product.category.name if product.category else 'Uncategorized',
                'unit': getattr(product, 'unit', 'pieces'),
                'stock_quantity': getattr(product, 'stock_quantity', 0),
                'is_available': getattr(product, 'is_available', True)
            }
            products_data.append(product_data)
        
        return jsonify({'success': True, 'data': products_data})
    except Exception as e:
        print(f"Error fetching products: {str(e)}")
        # Return mock data as fallback
        return jsonify({'success': True, 'data': products})

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    product = next((p for p in products if p['id'] == product_id), None)
    if product:
        return jsonify({'success': True, 'data': product})
    return jsonify({'success': False, 'message': 'Product not found'}), 404

@app.route('/api/categories', methods=['GET'])
def get_categories():
    return jsonify({'success': True, 'data': categories})

@app.route('/api/categories/<category_id>/products', methods=['GET'])
def get_category_products(category_id):
    category_products = [p for p in products if p['category'] == category_id]
    return jsonify({'success': True, 'data': category_products})

@app.route('/api/auth/send-otp', methods=['POST'])
def send_otp():
    try:
        data = request.get_json()
        phone = data.get('phone')
        
        if not phone:
            return jsonify({'success': False, 'message': 'Phone number is required'}), 400
        
        # Validate phone format (international format)
        if not phone.startswith('+') or len(phone) < 10:
            return jsonify({
                'success': False, 
                'message': 'Invalid phone format. Use international format (e.g., +919876543210)'
            }), 400
        
        # Generate 6-digit OTP
        otp = str(random.randint(100000, 999999))
        expiry_minutes = int(os.getenv('OTP_EXPIRY_MINUTES', 5))
        expiry_time = datetime.now() + timedelta(minutes=expiry_minutes)
        
        # Store OTP with expiry
        otp_store[phone] = {
            'otp': otp,
            'expiry_time': expiry_time
        }
        
        # Send OTP via Twilio
        if twilio_client:
            try:
                message = twilio_client.messages.create(
                    body=f'Your Rapidmart verification code is: {otp}. Valid for {expiry_minutes} minutes.',
                    from_=TWILIO_PHONE,
                    to=phone
                )
                
                print(f'✅ OTP sent to {phone}: {otp}')
                return jsonify({
                    'success': True,
                    'message': 'OTP sent successfully',
                    'phone': phone
                })
            except Exception as e:
                print(f'Twilio Error: {str(e)}')
                # Still store OTP for development/testing
                print(f'📱 [DEV MODE] OTP for {phone}: {otp}')
                return jsonify({
                    'success': True,
                    'message': 'OTP generated (check server console)',
                    'phone': phone,
                    'devMode': True,
                    'otp': otp if os.getenv('NODE_ENV') == 'development' else None
                })
        else:
            # Mock mode - just log OTP
            print(f'📱 [MOCK MODE] OTP for {phone}: {otp}')
            return jsonify({
                'success': True,
                'message': 'OTP sent (check server console)',
                'phone': phone,
                'mockMode': True,
                'otp': otp  # In production, never send OTP in response
            })
    
    except Exception as e:
        print(f'Send OTP Error: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to send OTP', 'error': str(e)}), 500

@app.route('/api/auth/verify-otp', methods=['POST'])
def verify_otp():
    try:
        data = request.get_json()
        phone = data.get('phone')
        otp = data.get('otp')
        
        if not phone or not otp:
            return jsonify({'success': False, 'message': 'Phone and OTP are required'}), 400
        
        stored_data = otp_store.get(phone)
        
        if not stored_data:
            return jsonify({'success': False, 'message': 'OTP not found or expired'}), 400
        
        # Check if OTP is expired
        if datetime.now() > stored_data['expiry_time']:
            del otp_store[phone]
            return jsonify({'success': False, 'message': 'OTP has expired'}), 400
        
        # Verify OTP
        if stored_data['otp'] != str(otp):
            return jsonify({'success': False, 'message': 'Invalid OTP'}), 400
        
        # OTP verified successfully
        del otp_store[phone]
        
        # Generate a mock token (use JWT in production)
        token = f'mock-jwt-token-{int(datetime.now().timestamp())}'
        
        print(f'✅ OTP verified successfully for {phone}')
        
        return jsonify({
            'success': True,
            'message': 'OTP verified successfully',
            'token': token,
            'user': {
                'phone': phone,
                'id': int(datetime.now().timestamp()),
                'name': 'User'
            }
        })
    
    except Exception as e:
        print(f'Verify OTP Error: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to verify OTP', 'error': str(e)}), 500

@app.route('/api/auth/resend-otp', methods=['POST'])
def resend_otp():
    try:
        data = request.get_json()
        phone = data.get('phone')
        
        if not phone:
            return jsonify({'success': False, 'message': 'Phone number is required'}), 400
        
        # Delete old OTP if exists
        if phone in otp_store:
            del otp_store[phone]
        
        # Reuse send_otp logic
        return send_otp()
    
    except Exception as e:
        print(f'Resend OTP Error: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to resend OTP', 'error': str(e)}), 500

@app.route('/api/orders', methods=['GET'])
def get_orders():
    return jsonify({
        'success': True,
        'data': [
            {'id': 1, 'date': '2024-11-01', 'total': 450, 'status': 'delivered'},
            {'id': 2, 'date': '2024-11-03', 'total': 320, 'status': 'pending'}
        ]
    })

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json()
    items = data.get('items')
    total = data.get('total')
    address = data.get('address')
    
    return jsonify({
        'success': True,
        'message': 'Order placed successfully',
        'orderId': int(datetime.now().timestamp()),
        'data': {
            'items': items,
            'total': total,
            'address': address,
            'status': 'pending'
        }
    })

# Database-integrated Order Management
@app.route('/api/orders/create', methods=['POST'])
def create_database_order():
    """Create new order with database persistence and real-time tracking"""
    try:
        data = request.get_json()
        user_phone = data.get('user_phone')
        items = data.get('items', [])
        delivery_address = data.get('delivery_address')
        total_amount = float(data.get('total_amount', 0))
        
        # Get or create user
        user = User.query.filter_by(phone=user_phone).first()
        if not user:
            user = User(phone=user_phone)
            db.session.add(user)
            db.session.flush()  # Get user ID
        
        # Create order
        order_id = f'ORD{int(datetime.now().timestamp())}'
        order = Order(
            id=order_id,
            user_id=user.id,
            status='PLACED',
            total_amount=total_amount,
            final_amount=total_amount,
            estimated_delivery=datetime.now() + timedelta(minutes=10)
        )
        
        # Add order address if provided
        if delivery_address:
            address = UserAddress(
                user_id=user.id,
                title=delivery_address.get('title', 'Current Order'),
                address_line1=delivery_address.get('address_line1'),
                city=delivery_address.get('city', 'Delhi'),
                state=delivery_address.get('state', 'Delhi'),
                pin_code=delivery_address.get('pin_code', '110001')
            )
            db.session.add(address)
            db.session.flush()
            order.delivery_address_id = address.id
        
        db.session.add(order)
        
        # Add order items
        for item in items:
            order_item = OrderItem(
                order_id=order_id,
                product_id=item.get('id'),
                quantity=item.get('quantity'),
                price=item.get('price'),
                total_amount=item.get('quantity') * item.get('price')
            )
            db.session.add(order_item)
        
        # Add initial tracking
        tracking = OrderTracking(
            order_id=order_id,
            status='PLACED',
            message='Order placed successfully'
        )
        db.session.add(tracking)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Order created successfully',
            'data': {
                'order_id': order_id,
                'status': 'PLACED',
                'estimated_delivery': order.estimated_delivery.isoformat(),
                'tracking_url': f'/track/{order_id}',
                'total_amount': total_amount
            }
        })
        
    except Exception as e:
        db.session.rollback()
        print(f'Create Order Error: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to create order', 'error': str(e)}), 500

@app.route('/api/orders/<order_id>', methods=['GET'])
def get_order_details(order_id):
    """Get detailed order information with tracking history"""
    try:
        order = Order.query.filter_by(id=order_id).first()
        if not order:
            return jsonify({'success': False, 'message': 'Order not found'}), 404
        
        # Get tracking history
        tracking_history = OrderTracking.query.filter_by(order_id=order_id).order_by(OrderTracking.created_at).all()
        
        order_data = order.to_dict()
        order_data['tracking_history'] = [track.to_dict() for track in tracking_history]
        
        return jsonify({
            'success': True,
            'data': order_data
        })
        
    except Exception as e:
        print(f'Get Order Error: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to get order details', 'error': str(e)}), 500

@app.route('/api/orders/<order_id>/status', methods=['PUT'])
def update_order_status(order_id):
    """Update order status and add tracking entry"""
    try:
        data = request.get_json()
        new_status = data.get('status')
        message = data.get('message', f'Order status updated to {new_status}')
        location = data.get('location')  # {lat, lng}
        
        order = Order.query.filter_by(id=order_id).first()
        if not order:
            return jsonify({'success': False, 'message': 'Order not found'}), 404
        
        # Update order status
        order.status = new_status
        order.updated_at = datetime.now()
        
        # Update delivery time based on status
        if new_status == 'PICKED_UP':
            order.estimated_delivery = datetime.now() + timedelta(minutes=5)
        elif new_status == 'DELIVERED':
            order.delivered_at = datetime.now()
        
        # Add tracking entry
        tracking = OrderTracking(
            order_id=order_id,
            status=new_status,
            message=message,
            location_latitude=location.get('lat') if location else None,
            location_longitude=location.get('lng') if location else None
        )
        db.session.add(tracking)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Order status updated successfully',
            'data': {
                'order_id': order_id,
                'status': new_status,
                'estimated_delivery': order.estimated_delivery.isoformat() if order.estimated_delivery else None
            }
        })
        
    except Exception as e:
        db.session.rollback()
        print(f'Update Order Status Error: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to update order status', 'error': str(e)}), 500

@app.route('/api/tracking/<order_id>/live', methods=['GET'])
def get_live_tracking(order_id):
    """Get live tracking information for an order"""
    try:
        order = Order.query.filter_by(id=order_id).first()
        if not order:
            return jsonify({'success': False, 'message': 'Order not found'}), 404
        
        # Get latest tracking
        latest_tracking = OrderTracking.query.filter_by(order_id=order_id).order_by(OrderTracking.created_at.desc()).first()
        
        # Calculate ETA
        eta_minutes = 0
        if order.estimated_delivery:
            eta_minutes = max(0, int((order.estimated_delivery - datetime.now()).total_seconds() / 60))
        
        tracking_data = {
            'order_id': order_id,
            'status': order.status,
            'eta_minutes': eta_minutes,
            'estimated_delivery': order.estimated_delivery.isoformat() if order.estimated_delivery else None,
            'current_location': None,
            'delivery_partner': None
        }
        
        # Add delivery partner info if available
        if order.delivery_partner_id:
            partner = DeliveryPartner.query.get(order.delivery_partner_id)
            if partner:
                tracking_data['delivery_partner'] = {
                    'name': partner.name,
                    'phone': partner.phone,
                    'rating': partner.rating,
                    'current_location': partner.to_dict()['current_location']
                }
        
        # Add latest location from tracking
        if latest_tracking and latest_tracking.location_latitude:
            tracking_data['current_location'] = {
                'latitude': latest_tracking.location_latitude,
                'longitude': latest_tracking.location_longitude
            }
        
        return jsonify({
            'success': True,
            'data': tracking_data
        })
        
    except Exception as e:
        print(f'Get Live Tracking Error: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to get tracking information', 'error': str(e)}), 500

# Helper endpoint to initialize database tables
@app.route('/api/init-db', methods=['POST'])
def init_database():
    """Initialize database tables - run this once to set up the database"""
    try:
        db.create_all()
        
        # Add sample delivery partners
        if not DeliveryPartner.query.first():
            partners = [
                DeliveryPartner(name='Rajesh Kumar', phone='+919876543210', vehicle_type='bike', rating=4.8, total_deliveries=250, current_latitude=28.7041, current_longitude=77.1025),
                DeliveryPartner(name='Amit Singh', phone='+919876543211', vehicle_type='bike', rating=4.6, total_deliveries=180, current_latitude=28.7041, current_longitude=77.1025),
                DeliveryPartner(name='Priya Sharma', phone='+919876543212', vehicle_type='bicycle', rating=4.9, total_deliveries=320, current_latitude=28.7041, current_longitude=77.1025)
            ]
            for partner in partners:
                db.session.add(partner)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Database initialized successfully',
            'tables_created': ['users', 'orders', 'order_items', 'order_tracking', 'delivery_partners', 'user_addresses', 'products', 'categories']
        })
        
    except Exception as e:
        db.session.rollback()
        print(f'Database Initialization Error: {str(e)}')
        return jsonify({'success': False, 'message': 'Failed to initialize database', 'error': str(e)}), 500
# Admin Dashboard Routes
@app.route('/admin')
def admin_dashboard():
    """Professional Admin Dashboard - InstaMart"""
    try:
        # Get dashboard metrics with error handling
        users_count = User.query.count() or 0
        orders_count = Order.query.count() or 0
        partners_count = DeliveryPartner.query.count() or 0
        addresses_count = UserAddress.query.count() or 0
        
        # Calculate revenue and other metrics
        today_orders = Order.query.filter(Order.created_at.like(f"{datetime.now().strftime('%Y-%m-%d')}%")).count()
        
        # Calculate total revenue safely
        try:
            total_revenue = sum([float(order.total_amount or 0) for order in Order.query.all()])
        except (ValueError, TypeError):
            total_revenue = 0
            
        active_orders = Order.query.filter(~Order.status.in_(['delivered', 'cancelled'])).count()
        
        # Get recent orders safely
        try:
            recent_orders = Order.query.order_by(Order.created_at.desc()).limit(5).all()
        except:
            recent_orders = []
        
        # Build recent orders HTML
        recent_orders_html = ""
        if recent_orders:
            for order in recent_orders:
                try:
                    user_phone = order.user.phone if order.user else "Unknown"
                    order_time = order.created_at.strftime("%H:%M") if order.created_at else "N/A"
                    status_class = order.status.lower().replace(" ", "_") if order.status else "unknown"
                    order_id_formatted = f"#{int(order.id):04d}" if order.id and str(order.id).isdigit() else f"#{order.id}" if order.id else "#0000"
                    order_amount = f"₹{float(order.total_amount):,.0f}" if order.total_amount else "₹0"
                    
                    recent_orders_html += f"""
                                            <tr>
                                                <td class="order-id">{order_id_formatted}</td>
                                                <td>{user_phone}</td>
                                                <td><span class="status-badge {status_class}">{order.status or 'Unknown'}</span></td>
                                                <td class="amount">{order_amount}</td>
                                                <td>{order_time}</td>
                                            </tr>"""
                except Exception as e:
                    # Skip problematic orders
                    continue
        else:
            recent_orders_html = """
                                        <tr>
                                            <td colspan="5" style="text-align: center; padding: 20px; color: #64748b;">
                                                No recent orders found.
                                            </td>
                                        </tr>"""

        return f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>InstaMart - Admin Dashboard</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
            <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
            <style>
                * {{ margin: 0; padding: 0; box-sizing: border-box; }}
                
                body {{ 
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
                    background: #f8fafc; 
                    color: #1e293b; 
                    line-height: 1.6;
                }}
                
                .admin-container {{ 
                    display: flex; 
                    min-height: 100vh; 
                }}
                
                /* Sidebar */
                .sidebar {{ 
                    width: 280px; 
                    background: linear-gradient(180deg, #1e40af 0%, #1e3a8a 100%); 
                    color: white; 
                    position: fixed; 
                    height: 100vh; 
                    overflow-y: auto;
                    box-shadow: 4px 0 20px rgba(0,0,0,0.1);
                }}
                
                .sidebar-header {{ 
                    padding: 24px; 
                    border-bottom: 1px solid rgba(255,255,255,0.1); 
                }}
                
                .logo {{ 
                    display: flex; 
                    align-items: center; 
                    gap: 12px; 
                    font-size: 20px; 
                    font-weight: 700; 
                }}
                
                .logo i {{ 
                    background: rgba(255,255,255,0.2); 
                    padding: 8px; 
                    border-radius: 8px; 
                    font-size: 24px; 
                }}
                
                .sidebar-nav {{ 
                    padding: 24px 0; 
                }}
                
                .nav-section {{ 
                    margin-bottom: 32px; 
                }}
                
                .nav-section-title {{ 
                    padding: 0 24px; 
                    font-size: 11px; 
                    font-weight: 600; 
                    text-transform: uppercase; 
                    letter-spacing: 1px; 
                    opacity: 0.7; 
                    margin-bottom: 16px; 
                }}
                
                .nav-item {{ 
                    display: flex; 
                    align-items: center; 
                    gap: 12px; 
                    padding: 12px 24px; 
                    color: rgba(255,255,255,0.9); 
                    text-decoration: none; 
                    transition: all 0.2s ease; 
                    border-left: 3px solid transparent; 
                }}
                
                .nav-item:hover, .nav-item.active {{ 
                    background: rgba(255,255,255,0.1); 
                    color: white; 
                    border-left-color: #60a5fa; 
                }}
                
                .nav-item i {{ 
                    width: 20px; 
                    text-align: center; 
                }}
                
                /* Main Content */
                .main-content {{ 
                    flex: 1; 
                    margin-left: 280px; 
                    padding: 32px; 
                }}
                
                .dashboard-header {{ 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: center; 
                    margin-bottom: 32px; 
                }}
                
                .dashboard-title {{ 
                    font-size: 28px; 
                    font-weight: 700; 
                    color: #0f172a; 
                }}
                
                .dashboard-subtitle {{ 
                    color: #64748b; 
                    margin-top: 4px; 
                }}
                
                .header-actions {{ 
                    display: flex; 
                    gap: 12px; 
                }}
                
                .btn {{ 
                    padding: 10px 20px; 
                    border-radius: 8px; 
                    font-weight: 500; 
                    text-decoration: none; 
                    transition: all 0.2s ease; 
                    border: none; 
                    cursor: pointer; 
                    font-size: 14px;
                }}
                
                .btn-primary {{ 
                    background: #3b82f6; 
                    color: white; 
                }}
                
                .btn-primary:hover {{ 
                    background: #2563eb; 
                }}
                
                .btn-secondary {{ 
                    background: white; 
                    color: #374151; 
                    border: 1px solid #d1d5db; 
                }}
                
                .btn-secondary:hover {{ 
                    background: #f9fafb; 
                }}
                
                /* Stats Grid */
                .stats-grid {{ 
                    display: grid; 
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); 
                    gap: 24px; 
                    margin-bottom: 32px; 
                }}
                
                .stat-card {{ 
                    background: white; 
                    padding: 24px; 
                    border-radius: 12px; 
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
                    border: 1px solid #f1f5f9;
                    position: relative;
                    overflow: hidden;
                }}
                
                .stat-card::before {{
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: var(--accent-color, #3b82f6);
                }}
                
                .stat-card.revenue::before {{ --accent-color: #10b981; }}
                .stat-card.orders::before {{ --accent-color: #f59e0b; }}
                .stat-card.users::before {{ --accent-color: #8b5cf6; }}
                .stat-card.partners::before {{ --accent-color: #ef4444; }}
                
                .stat-header {{ 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: flex-start; 
                    margin-bottom: 16px; 
                }}
                
                .stat-title {{ 
                    font-size: 14px; 
                    font-weight: 500; 
                    color: #64748b; 
                    text-transform: uppercase; 
                    letter-spacing: 0.5px; 
                }}
                
                .stat-icon {{ 
                    width: 48px; 
                    height: 48px; 
                    border-radius: 12px; 
                    display: flex; 
                    align-items: center; 
                    justify-content: center; 
                    font-size: 20px; 
                }}
                
                .stat-icon.revenue {{ background: #d1fae5; color: #10b981; }}
                .stat-icon.orders {{ background: #fef3c7; color: #f59e0b; }}
                .stat-icon.users {{ background: #ede9fe; color: #8b5cf6; }}
                .stat-icon.partners {{ background: #fee2e2; color: #ef4444; }}
                
                .stat-value {{ 
                    font-size: 36px; 
                    font-weight: 700; 
                    color: #0f172a; 
                    margin-bottom: 8px;
                }}
                
                .stat-change {{ 
                    display: flex; 
                    align-items: center; 
                    gap: 4px; 
                    font-size: 14px; 
                    font-weight: 500; 
                }}
                
                .stat-change.positive {{ color: #10b981; }}
                .stat-change.neutral {{ color: #64748b; }}
                
                /* Dashboard Grid */
                .dashboard-grid {{ 
                    display: grid; 
                    grid-template-columns: 2fr 1fr; 
                    gap: 24px; 
                    margin-bottom: 32px; 
                }}
                
                .dashboard-card {{ 
                    background: white; 
                    border-radius: 12px; 
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1); 
                    border: 1px solid #f1f5f9;
                }}
                
                .card-header {{ 
                    padding: 24px 24px 0; 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: center; 
                }}
                
                .card-title {{ 
                    font-size: 18px; 
                    font-weight: 600; 
                    color: #0f172a; 
                }}
                
                .card-content {{ 
                    padding: 24px; 
                }}
                
                /* Recent Orders */
                .recent-orders {{ 
                    grid-column: span 2; 
                }}
                
                .orders-table {{ 
                    width: 100%; 
                    border-collapse: collapse; 
                }}
                
                .orders-table th {{ 
                    text-align: left; 
                    padding: 12px 16px; 
                    font-weight: 600; 
                    color: #374151; 
                    border-bottom: 1px solid #f1f5f9; 
                    font-size: 14px;
                }}
                
                .orders-table td {{ 
                    padding: 16px; 
                    border-bottom: 1px solid #f8fafc; 
                    font-size: 14px;
                }}
                
                .order-id {{ 
                    font-weight: 600; 
                    color: #3b82f6; 
                }}
                
                .status-badge {{ 
                    padding: 4px 12px; 
                    border-radius: 20px; 
                    font-size: 12px; 
                    font-weight: 500; 
                    text-transform: capitalize; 
                }}
                
                .status-badge.pending {{ background: #fef3c7; color: #f59e0b; }}
                .status-badge.confirmed {{ background: #dbeafe; color: #3b82f6; }}
                .status-badge.preparing {{ background: #e0e7ff; color: #6366f1; }}
                .status-badge.out_for_delivery {{ background: #fed7d7; color: #ef4444; }}
                .status-badge.delivered {{ background: #d1fae5; color: #10b981; }}
                .status-badge.cancelled {{ background: #f3f4f6; color: #6b7280; }}
                
                .amount {{ 
                    font-weight: 600; 
                    color: #10b981; 
                }}
                
                /* Quick Actions */
                .quick-actions {{ 
                    display: grid; 
                    gap: 16px; 
                }}
                
                .action-btn {{ 
                    display: flex; 
                    align-items: center; 
                    gap: 12px; 
                    padding: 16px; 
                    background: #f8fafc; 
                    border-radius: 8px; 
                    text-decoration: none; 
                    color: #374151; 
                    transition: all 0.2s ease; 
                    border: 1px solid #e2e8f0;
                }}
                
                .action-btn:hover {{ 
                    background: #f1f5f9; 
                    transform: translateY(-1px); 
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }}
                
                .action-btn i {{ 
                    width: 20px; 
                    text-align: center; 
                    color: #64748b; 
                }}
                
                /* Responsive */
                @media (max-width: 1024px) {{
                    .dashboard-grid {{ 
                        grid-template-columns: 1fr; 
                    }}
                    
                    .sidebar {{
                        transform: translateX(-100%);
                        transition: transform 0.3s ease;
                    }}
                    
                    .main-content {{
                        margin-left: 0;
                    }}
                }}
                
                @media (max-width: 768px) {{
                    .main-content {{ 
                        padding: 16px; 
                    }}
                    
                    .stats-grid {{ 
                        grid-template-columns: repeat(2, 1fr); 
                    }}
                    
                    .dashboard-header {{
                        flex-direction: column;
                        gap: 16px;
                        align-items: flex-start;
                    }}
                }}
            </style>
        </head>
        <body>
            <div class="admin-container">
                <!-- Sidebar -->
                <div class="sidebar">
                    <div class="sidebar-header">
                        <div class="logo">
                            <i class="fas fa-shopping-bag"></i>
                            <span>InstaMart Admin</span>
                        </div>
                    </div>
                    <nav class="sidebar-nav">
                        <div class="nav-section">
                            <div class="nav-section-title">Overview</div>
                            <a href="/admin" class="nav-item active">
                                <i class="fas fa-chart-line"></i>
                                <span>Dashboard</span>
                            </a>
                            <a href="/admin/analytics" class="nav-item">
                                <i class="fas fa-chart-pie"></i>
                                <span>Analytics</span>
                            </a>
                        </div>
                        <div class="nav-section">
                            <div class="nav-section-title">Management</div>
                            <a href="/admin/orders" class="nav-item">
                                <i class="fas fa-shopping-cart"></i>
                                <span>Orders</span>
                            </a>
                            <a href="/admin/users" class="nav-item">
                                <i class="fas fa-users"></i>
                                <span>Customers</span>
                            </a>
                            <a href="/admin/partners" class="nav-item">
                                <i class="fas fa-motorcycle"></i>
                                <span>Delivery Partners</span>
                            </a>
                            <a href="/admin/products" class="nav-item">
                                <i class="fas fa-box"></i>
                                <span>Products</span>
                            </a>
                        </div>
                        <div class="nav-section">
                            <div class="nav-section-title">Tools</div>
                            <a href="/admin/tracking" class="nav-item">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>Live Tracking</span>
                            </a>
                            <a href="/admin/notifications" class="nav-item">
                                <i class="fas fa-bell"></i>
                                <span>Notifications</span>
                            </a>
                            <a href="/admin/database-export" class="nav-item">
                                <i class="fas fa-download"></i>
                                <span>Export Data</span>
                            </a>
                        </div>
                    </nav>
                </div>
                
                <!-- Main Content -->
                <div class="main-content">
                    <div class="dashboard-header">
                        <div>
                            <h1 class="dashboard-title">Dashboard Overview</h1>
                            <p class="dashboard-subtitle">Welcome back! Here's what's happening with your business today.</p>
                        </div>
                        <div class="header-actions">
                            <a href="/admin/database-export" class="btn btn-secondary">
                                <i class="fas fa-download"></i> Export Data
                            </a>
                            <a href="/admin/orders?status=pending" class="btn btn-primary">
                                <i class="fas fa-plus"></i> New Order
                            </a>
                        </div>
                    </div>
                    
                    <!-- Stats Grid -->
                    <div class="stats-grid">
                        <div class="stat-card revenue">
                            <div class="stat-header">
                                <div class="stat-title">Total Revenue</div>
                                <div class="stat-icon revenue">
                                    <i class="fas fa-rupee-sign"></i>
                                </div>
                            </div>
                            <div class="stat-value">₹{total_revenue:,.0f}</div>
                            <div class="stat-change positive">
                                <i class="fas fa-arrow-up"></i>
                                <span>+12.5% from last month</span>
                            </div>
                        </div>
                        
                        <div class="stat-card orders">
                            <div class="stat-header">
                                <div class="stat-title">Total Orders</div>
                                <div class="stat-icon orders">
                                    <i class="fas fa-shopping-cart"></i>
                                </div>
                            </div>
                            <div class="stat-value">{orders_count}</div>
                            <div class="stat-change positive">
                                <i class="fas fa-arrow-up"></i>
                                <span>+{today_orders} today</span>
                            </div>
                        </div>
                        
                        <div class="stat-card users">
                            <div class="stat-header">
                                <div class="stat-title">Active Users</div>
                                <div class="stat-icon users">
                                    <i class="fas fa-users"></i>
                                </div>
                            </div>
                            <div class="stat-value">{users_count}</div>
                            <div class="stat-change neutral">
                                <i class="fas fa-minus"></i>
                                <span>Registered customers</span>
                            </div>
                        </div>
                        
                        <div class="stat-card partners">
                            <div class="stat-header">
                                <div class="stat-title">Active Partners</div>
                                <div class="stat-icon partners">
                                    <i class="fas fa-motorcycle"></i>
                                </div>
                            </div>
                            <div class="stat-value">{partners_count}</div>
                            <div class="stat-change neutral">
                                <i class="fas fa-circle"></i>
                                <span>{active_orders} active deliveries</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Dashboard Grid -->
                    <div class="dashboard-grid">
                        <!-- Recent Orders -->
                        <div class="dashboard-card recent-orders">
                            <div class="card-header">
                                <h3 class="card-title">Recent Orders</h3>
                                <a href="/admin/orders" class="btn btn-secondary">View All</a>
                            </div>
                            <div class="card-content">
                                <table class="orders-table">
                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Customer</th>
                                            <th>Status</th>
                                            <th>Amount</th>
                                            <th>Time</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recent_orders_html}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        
                        <!-- Quick Actions -->
                        <div class="dashboard-card">
                            <div class="card-header">
                                <h3 class="card-title">Quick Actions</h3>
                            </div>
                            <div class="card-content">
                                <div class="quick-actions">
                                    <a href="/admin/orders?status=pending" class="action-btn">
                                        <i class="fas fa-clock"></i>
                                        <div>
                                            <div style="font-weight: 500;">Pending Orders</div>
                                            <div style="font-size: 12px; color: #64748b;">Manage pending orders</div>
                                        </div>
                                    </a>
                                    
                                    <a href="/admin/partners" class="action-btn">
                                        <i class="fas fa-motorcycle"></i>
                                        <div>
                                            <div style="font-weight: 500;">Delivery Partners</div>
                                            <div style="font-size: 12px; color: #64748b;">View partner status</div>
                                        </div>
                                    </a>
                                    
                                    <a href="/admin/tracking" class="action-btn">
                                        <i class="fas fa-map-marker-alt"></i>
                                        <div>
                                            <div style="font-weight: 500;">Live Tracking</div>
                                            <div style="font-size: 12px; color: #64748b;">Track deliveries</div>
                                        </div>
                                    </a>
                                    
                                    <a href="/admin/users" class="action-btn">
                                        <i class="fas fa-users"></i>
                                        <div>
                                            <div style="font-weight: 500;">Customer Management</div>
                                            <div style="font-size: 12px; color: #64748b;">Manage customers</div>
                                        </div>
                                    </a>
                                    
                                    <a href="/admin/database-export" class="action-btn">
                                        <i class="fas fa-download"></i>
                                        <div>
                                            <div style="font-weight: 500;">Export Data</div>
                                            <div style="font-size: 12px; color: #64748b;">Download reports</div>
                                        </div>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            """ + """
            <script>
                // Add some interactivity
                document.addEventListener('DOMContentLoaded', function() {
                    // Highlight active nav item
                    const currentPath = window.location.pathname;
                    document.querySelectorAll('.nav-item').forEach(item => {
                        if (item.getAttribute('href') === currentPath) {
                            item.classList.add('active');
                        }
                    });
                    
                    // Real-time dashboard updates
                    function updateDashboard() {
                        fetch('/api/admin/realtime-stats')
                            .then(response => response.json())
                            .then(data => {
                                if (data.success) {
                                    const stats = data.data;
                                    
                                    // Update revenue
                                    const revenueElement = document.querySelector('.stat-card.revenue .stat-value');
                                    if (revenueElement) revenueElement.textContent = '₹' + stats.total_revenue.toLocaleString();
                                    
                                    // Update orders  
                                    const ordersElement = document.querySelector('.stat-card.orders .stat-value');
                                    if (ordersElement) ordersElement.textContent = stats.total_orders;
                                    
                                    const todayOrdersSpan = document.querySelector('.stat-card.orders .stat-change span');
                                    if (todayOrdersSpan) todayOrdersSpan.textContent = '+' + stats.today_orders + ' today';
                                    
                                    // Update users
                                    const usersElement = document.querySelector('.stat-card.users .stat-value');
                                    if (usersElement) usersElement.textContent = stats.total_users;
                                    
                                    // Update partners
                                    const partnersElement = document.querySelector('.stat-card.partners .stat-value'); 
                                    if (partnersElement) partnersElement.textContent = stats.active_partners;
                                    
                                    // Update recent orders table
                                    const recentOrdersBody = document.querySelector('.orders-table tbody');
                                    if (recentOrdersBody && stats.recent_orders) {
                                        let ordersHtml = '';
                                        stats.recent_orders.forEach(order => {
                                            ordersHtml += '<tr>' +
                                                '<td class="order-id">' + order.id + '</td>' +
                                                '<td class="customer">' + order.user_phone + '</td>' +
                                                '<td><span class="status status-' + order.status.toLowerCase() + '">' + order.status + '</span></td>' +
                                                '<td class="amount">₹' + order.amount + '</td>' +
                                                '<td class="time">' + order.created_at + '</td>' +
                                                '</tr>';
                                        });
                                        recentOrdersBody.innerHTML = ordersHtml || '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #64748b;">No recent orders</td></tr>';
                                    }
                                    
                                    // Add live indicator to navbar
                                    const navbar = document.querySelector('.admin-navbar .navbar-brand');
                                    if (navbar) {
                                        const updatedTime = new Date().toLocaleTimeString();
                                        navbar.innerHTML = '<i class="fas fa-tachometer-alt"></i> <span>InstaMart Admin</span> <small style="font-size: 11px; opacity: 0.8; margin-left: 10px; background: rgba(16,185,129,0.1); color: #10b981; padding: 2px 8px; border-radius: 10px; border: 1px solid rgba(16,185,129,0.2);">● LIVE ' + updatedTime + '</small>';
                                    }
                                    
                                    console.log('✅ Dashboard updated with real data:', new Date().toISOString());
                                } else {
                                    console.error('❌ Dashboard update failed:', data.error);
                                }
                            })
                            .catch(error => {
                                console.error('❌ Dashboard fetch error:', error);
                                // Show offline indicator
                                const navbar = document.querySelector('.admin-navbar .navbar-brand');
                                if (navbar) {
                                    navbar.innerHTML = '<i class="fas fa-tachometer-alt"></i> <span>InstaMart Admin</span> <small style="font-size: 11px; opacity: 0.7; margin-left: 10px; background: rgba(239,68,68,0.1); color: #dc2626; padding: 2px 8px; border-radius: 10px; border: 1px solid rgba(239,68,68,0.2);">● OFFLINE</small>';
                                }
                            });
                    }
                    
                    // Update every 10 seconds for real-time feeling
                    setInterval(updateDashboard, 10000);
                    
                    // Initial update after 1 second
                    setTimeout(updateDashboard, 1000);
                    
                    // Show loading indicator initially
                    const navbar = document.querySelector('.admin-navbar .navbar-brand');
                    if (navbar) {
                        navbar.innerHTML = '<i class="fas fa-tachometer-alt"></i> <span>InstaMart Admin</span> <small style="font-size: 11px; opacity: 0.7; margin-left: 10px; background: rgba(59,130,246,0.1); color: #3b82f6; padding: 2px 8px; border-radius: 10px; border: 1px solid rgba(59,130,246,0.2);">● LOADING...</small>';
                    }
                });
            </script>
        </body>
        </html>
        """
        
    except Exception as e:
        return f"""
        <html>
        <head><title>Admin Dashboard Error</title></head>
        <body style="font-family: Arial; padding: 40px; text-align: center;">
            <h2 style="color: #e74c3c;">⚠️ Dashboard Error</h2>
            <p>Error loading admin dashboard: {str(e)}</p>
            <a href="/admin" style="color: #3498db;">Try Again</a>
        </body>
        </html>
        """, 500

@app.route('/admin/analytics')
def admin_analytics():
    """Analytics dashboard with charts and metrics"""
    try:
        orders = Order.query.all()
        
        return f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Analytics - InstaMart Admin</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
            <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
            <style>
                body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
                .container {{ max-width: 1200px; margin: 0 auto; }}
                .header {{ background: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                .title {{ font-size: 28px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }}
                .subtitle {{ color: #64748b; }}
                .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
                .back-btn:hover {{ color: #2563eb; }}
                .charts-grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(500px, 1fr)); gap: 30px; }}
                .chart-card {{ background: white; padding: 30px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                .chart-title {{ font-size: 20px; font-weight: 600; color: #0f172a; margin-bottom: 20px; }}
                canvas {{ max-height: 400px !important; }}
            </style>
        </head>
        <body>
            <div class="container">
                <a href="/admin" class="back-btn">
                    <i class="fas fa-arrow-left"></i>
                    Back to Dashboard
                </a>
                
                <div class="header">
                    <h1 class="title"><i class="fas fa-chart-pie"></i> Business Analytics</h1>
                    <p class="subtitle">Comprehensive insights into your business performance</p>
                </div>
                
                <div class="charts-grid">
                    <div class="chart-card">
                        <h3 class="chart-title">Orders Over Time</h3>
                        <canvas id="ordersChart"></canvas>
                    </div>
                    
                    <div class="chart-card">
                        <h3 class="chart-title">Revenue Distribution</h3>
                        <canvas id="revenueChart"></canvas>
                    </div>
                    
                    <div class="chart-card">
                        <h3 class="chart-title">Order Status Breakdown</h3>
                        <canvas id="statusChart"></canvas>
                    </div>
                    
                    <div class="chart-card">
                        <h3 class="chart-title">Monthly Performance</h3>
                        <canvas id="monthlyChart"></canvas>
                    </div>
                </div>
            </div>
            
            <script>
                // Orders Over Time Chart
                const ordersCtx = document.getElementById('ordersChart').getContext('2d');
                new Chart(ordersCtx, {{
                    type: 'line',
                    data: {{
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                        datasets: [{{
                            label: 'Orders',
                            data: [12, 19, 15, 25, 22, 30],
                            borderColor: '#3b82f6',
                            backgroundColor: '#3b82f6',
                            tension: 0.4
                        }}]
                    }},
                    options: {{
                        responsive: true,
                        plugins: {{
                            legend: {{ display: false }}
                        }},
                        scales: {{
                            y: {{ beginAtZero: true }}
                        }}
                    }}
                }});
                
                // Revenue Chart
                const revenueCtx = document.getElementById('revenueChart').getContext('2d');
                new Chart(revenueCtx, {{
                    type: 'doughnut',
                    data: {{
                        labels: ['COD', 'Online Payment', 'Wallet'],
                        datasets: [{{
                            data: [45, 35, 20],
                            backgroundColor: ['#10b981', '#3b82f6', '#f59e0b']
                        }}]
                    }},
                    options: {{
                        responsive: true,
                        plugins: {{
                            legend: {{ position: 'bottom' }}
                        }}
                    }}
                }});
                
                // Status Chart
                const statusCtx = document.getElementById('statusChart').getContext('2d');
                new Chart(statusCtx, {{
                    type: 'bar',
                    data: {{
                        labels: ['Pending', 'Confirmed', 'Preparing', 'Delivered'],
                        datasets: [{{
                            label: 'Orders',
                            data: [8, 12, 5, 25],
                            backgroundColor: ['#f59e0b', '#3b82f6', '#6366f1', '#10b981']
                        }}]
                    }},
                    options: {{
                        responsive: true,
                        plugins: {{
                            legend: {{ display: false }}
                        }},
                        scales: {{
                            y: {{ beginAtZero: true }}
                        }}
                    }}
                }});
                
                // Monthly Performance
                const monthlyCtx = document.getElementById('monthlyChart').getContext('2d');
                new Chart(monthlyCtx, {{
                    type: 'bar',
                    data: {{
                        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                        datasets: [{{
                            label: 'Revenue (₹)',
                            data: [15000, 22000, 18000, 28000],
                            backgroundColor: '#10b981'
                        }}]
                    }},
                    options: {{
                        responsive: true,
                        plugins: {{
                            legend: {{ display: false }}
                        }},
                        scales: {{
                            y: {{ beginAtZero: true }}
                        }}
                    }}
                }});
            </script>
        </body>
        </html>
        """
        
    except Exception as e:
        return f"Error loading analytics: {str(e)}", 500

@app.route('/admin/products')
def admin_products():
    """Product management dashboard"""
    try:
        products = Product.query.all()
        categories = Category.query.all()
        
        # Build products grid HTML
        products_html = ""
        for product in products[:12]:  # Show first 12 products
            try:
                product_name = product.name or 'Unknown Product'
                product_category = product.category.name if hasattr(product, 'category') and product.category else 'Uncategorized'
                product_price = f"₹{product.price}" if hasattr(product, 'price') and product.price else '₹0'
                product_stock = getattr(product, 'stock_quantity', 0)
                stock_status = 'In Stock' if product_stock > 0 else 'Out of Stock'
                stock_color = '#10b981' if product_stock > 0 else '#ef4444'
                
                products_html += f"""
                <div class="product-card">
                    <div class="product-name">{product_name}</div>
                    <div class="product-category">{product_category}</div>
                    <div class="product-price">{product_price}</div>
                    <div style="color: {stock_color}; font-size: 12px; margin: 8px 0;">
                        {stock_status} ({product_stock} units)
                    </div>
                    <div style="margin-top: 15px;">
                        <a href="/admin/products/{product.id}/edit" style="background: #3b82f6; color: white; border: none; padding: 8px 16px; border-radius: 6px; margin-right: 8px; cursor: pointer; text-decoration: none; display: inline-block;">
                            <i class="fas fa-edit"></i> Edit
                        </a>
                        <button onclick="if(confirm('Are you sure you want to delete this product?')) {{ 
                            fetch('/admin/products/{product.id}/delete', {{ method: 'POST' }})
                            .then(() => location.reload());
                        }}" style="background: #ef4444; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
                """
            except Exception:
                continue
        
        if not products_html:
            products_html = """
                <div style="grid-column: 1 / -1; background: white; padding: 40px; border-radius: 12px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <i class="fas fa-box" style="font-size: 48px; color: #d1d5db; margin-bottom: 16px;"></i>
                    <h3 style="color: #64748b; margin-bottom: 8px;">No Products Found</h3>
                    <p style="color: #9ca3af;">Start building your catalog by adding your first product.</p>
                    <a href="/admin/products/add" style="background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; margin-top: 16px;">
                        <i class="fas fa-plus"></i> Add First Product
                    </a>
                </div>
            """
        
        return f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Products - InstaMart Admin</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
            <style>
                body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
                .container {{ max-width: 1200px; margin: 0 auto; }}
                .header {{ background: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                .title {{ font-size: 28px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }}
                .subtitle {{ color: #64748b; }}
                .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
                .back-btn:hover {{ color: #2563eb; }}
                .stats-row {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }}
                .stat-card {{ background: white; padding: 20px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); text-align: center; }}
                .stat-number {{ font-size: 32px; font-weight: 700; color: #0f172a; }}
                .stat-label {{ color: #64748b; margin-top: 5px; }}
                .products-grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }}
                .product-card {{ background: white; padding: 20px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                .product-name {{ font-weight: 600; color: #0f172a; margin-bottom: 8px; }}
                .product-price {{ font-size: 18px; font-weight: 700; color: #10b981; }}
                .product-category {{ color: #64748b; font-size: 14px; }}
                .btn-add {{ background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500; display: inline-flex; align-items: center; gap: 8px; }}
                .btn-add:hover {{ background: #059669; }}
            </style>
        </head>
        <body>
            <div class="container">
                <a href="/admin" class="back-btn">
                    <i class="fas fa-arrow-left"></i>
                    Back to Dashboard
                </a>
                
                <div class="header">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h1 class="title"><i class="fas fa-box"></i> Product Management</h1>
                            <p class="subtitle">Manage your product catalog and inventory</p>
                        </div>
                        <a href="/admin/products/add" class="btn-add">
                            <i class="fas fa-plus"></i>
                            Add Product
                        </a>
                    </div>
                </div>
                
                <div class="stats-row">
                    <div class="stat-card">
                        <div class="stat-number">{len(products)}</div>
                        <div class="stat-label">Total Products</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">{len(categories)}</div>
                        <div class="stat-label">Categories</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">{len([p for p in products if hasattr(p, 'stock_quantity') and getattr(p, 'stock_quantity', 0) > 0])}</div>
                        <div class="stat-label">In Stock</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">{len([p for p in products if hasattr(p, 'stock') and getattr(p, 'stock', 0) == 0])}</div>
                        <div class="stat-label">Out of Stock</div>
                    </div>
                </div>
                
                <div class="products-grid">
                    {products_html}
                </div>
            </div>
        </body>
        </html>
        """
        
    except Exception as e:
        return f"""
        <html>
        <head><title>Products Error</title></head>
        <body style="font-family: Arial; padding: 40px; text-align: center;">
            <h2 style="color: #e74c3c;">⚠️ Products Error</h2>
            <p>Error loading products: {str(e)}</p>
            <a href="/admin" style="color: #3498db;">Back to Dashboard</a>
        </body>
        </html>
        """, 500

@app.route('/admin/products/add', methods=['GET', 'POST'])
def admin_add_product():
    """Add new product"""
    if request.method == 'POST':
        try:
            data = request.form
            
            # Create new product
            new_product = Product(
                name=data.get('name'),
                description=data.get('description'),
                price=float(data.get('price', 0)),
                category_id=int(data.get('category_id')) if data.get('category_id') else None,
                stock_quantity=int(data.get('stock', 0)),
                unit=data.get('unit', 'pieces'),  # Add unit field
                is_available=True,
                image_url=data.get('image_url') or 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300'
            )
            
            db.session.add(new_product)
            db.session.commit()
            
            return f'<script>alert("✅ Product added successfully! It will now appear in your store."); window.location="/admin/products";</script>'
        except Exception as e:
            return f'<script>alert("Error adding product: {str(e)}"); window.history.back();</script>'
    
    categories = Category.query.all()
    category_options = ""
    for cat in categories:
        category_options += f'<option value="{cat.id}">{cat.name}</option>'
    
    # Debug: Print categories info
    print(f"Debug: Found {len(categories)} categories")
    for cat in categories:
        print(f"- {cat.name} (ID: {cat.id})")
    
    # If no categories found, create them now
    if len(categories) == 0:
        print("No categories found, creating them now...")
        try:
            categories_data = [
                {'name': 'Fruits', 'slug': 'fruits', 'image_url': '/images/fruits.jpg'},
                {'name': 'Vegetables', 'slug': 'vegetables', 'image_url': '/images/vegetables.jpg'},
                {'name': 'Basic Items', 'slug': 'basic-items', 'image_url': '/images/basic.jpg'},
                {'name': 'Dairy', 'slug': 'dairy', 'image_url': '/images/dairy.jpg'},
                {'name': 'Bakery', 'slug': 'bakery', 'image_url': '/images/bakery.jpg'},
            ]
            
            for cat_data in categories_data:
                category = Category(**cat_data)
                db.session.add(category)
            
            db.session.commit()
            print('✅ Categories created successfully')
            
            # Refresh categories
            categories = Category.query.all()
            category_options = ""
            for cat in categories:
                category_options += f'<option value="{cat.id}">{cat.name}</option>'
        except Exception as e:
            print(f"Error creating categories: {str(e)}")
            # Provide fallback options
            category_options = '''
                <option value="1">Fruits</option>
                <option value="2">Vegetables</option>
                <option value="3">Basic Items</option>
                <option value="4">Dairy</option>
                <option value="5">Bakery</option>
            '''
    
    return f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Add Product - InstaMart Admin</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
        <style>
            body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
            .container {{ max-width: 600px; margin: 0 auto; }}
            .form-card {{ background: white; padding: 30px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
            .form-group {{ margin-bottom: 20px; }}
            label {{ display: block; margin-bottom: 8px; font-weight: 500; color: #374151; }}
            input, select, textarea {{ 
                width: 100%; 
                padding: 12px; 
                border: 1px solid #d1d5db; 
                border-radius: 6px; 
                font-size: 14px; 
                box-sizing: border-box;
                background-color: white;
                color: #111827;
            }}
            select {{ 
                appearance: menulist;
                -webkit-appearance: menulist;
                -moz-appearance: menulist;
                cursor: pointer;
                min-height: 44px;
            }}
            select option {{ 
                padding: 8px 12px;
                background-color: white;
                color: #111827;
                border: none;
            }}
            select option:hover {{ 
                background-color: #f3f4f6;
            }}
            textarea {{ height: 100px; resize: vertical; }}
            .btn {{ padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }}
            .btn-primary {{ background: #3b82f6; color: white; }}
            .btn-secondary {{ background: #6b7280; color: white; }}
            .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
        </style>
    </head>
    <body>
        <div class="container">
            <a href="/admin/products" class="back-btn">
                <i class="fas fa-arrow-left"></i>
                Back to Products
            </a>
            
            <div class="form-card">
                <h2 style="margin: 0 0 20px 0; color: #0f172a;">Add New Product</h2>
                
                <form method="POST">
                    <div class="form-group">
                        <label for="name">Product Name *</label>
                        <input type="text" id="name" name="name" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="description">Description</label>
                        <textarea id="description" name="description" placeholder="Enter product description..."></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label for="price">Price (₹) *</label>
                        <input type="number" id="price" name="price" step="0.01" min="0" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="unit">Unit *</label>
                        <select id="unit" name="unit" required>
                            <option value="pieces">Per Piece</option>
                            <option value="kg">Per Kg</option>
                            <option value="ltr">Per Liter</option>
                            <option value="dozen">Per Dozen</option>
                            <option value="gram">Per Gram</option>
                            <option value="packet">Per Packet</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="category_id">Category</label>
                        <select id="category_id" name="category_id">
                            <option value="">Select Category</option>
                            {category_options}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="stock">Stock Quantity *</label>
                        <input type="number" id="stock" name="stock" min="0" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="image_url">Image URL</label>
                        <input type="url" id="image_url" name="image_url" placeholder="https://example.com/image.jpg" onchange="updatePreview()">
                        <small style="color: #6b7280; margin-top: 5px; display: block;">💡 Tip: Use high-quality images from Unsplash or Pexels</small>
                        
                        <!-- Image Preview -->
                        <div id="imagePreview" style="margin-top: 15px; padding: 20px; border: 2px dashed #d1d5db; border-radius: 8px; text-align: center; background: #f9fafb;">
                            <div style="color: #9ca3af;">
                                <i class="fas fa-image" style="font-size: 48px; margin-bottom: 10px;"></i>
                                <div>Image preview will appear here</div>
                                <small>Enter image URL above to see preview</small>
                            </div>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 15px; margin-top: 30px;">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-plus"></i>
                            Add Product
                        </button>
                        <a href="/admin/products" class="btn btn-secondary">
                            <i class="fas fa-times"></i>
                            Cancel
                        </a>
                    </div>
                </form>
            </div>
        </div>
    </body>
    <script>
    function updatePreview() {{
        const imageUrl = document.getElementById('image_url').value;
        const preview = document.getElementById('imagePreview');
        
        if (imageUrl) {{
            preview.innerHTML = '<img src="' + imageUrl + '" alt="Product Preview" style="max-width: 100%; max-height: 200px; border-radius: 6px;" onerror="showImageError()">';
        }} else {{
            preview.innerHTML = `
                <div style="color: #9ca3af;">
                    <i class="fas fa-image" style="font-size: 48px; margin-bottom: 10px;"></i>
                    <div>Image preview will appear here</div>
                    <small>Enter image URL above to see preview</small>
                </div>
            `;
        }}
    }}
    
    function showImageError() {{
        document.getElementById('imagePreview').innerHTML = `
            <div style="color: #ef4444;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; margin-bottom: 10px;"></i>
                <div>Unable to load image</div>
                <small>Please check the URL and try again</small>
            </div>
        `;
    }}
    </script>
    </html>
    """

@app.route('/admin/products/<int:product_id>/edit', methods=['GET', 'POST'])
def admin_edit_product(product_id):
    """Edit product details"""
    product = Product.query.get_or_404(product_id)
    
    if request.method == 'POST':
        try:
            data = request.form
            product.name = data.get('name')
            product.description = data.get('description')
            product.price = float(data.get('price', 0))
            product.category_id = int(data.get('category_id')) if data.get('category_id') else None
            product.stock_quantity = int(data.get('stock', 0))
            product.unit = data.get('unit', product.unit)  # Keep existing unit if not provided
            product.image_url = data.get('image_url') or product.image_url
            product.is_available = data.get('is_available') == 'on'
            
            db.session.commit()
            return f'<script>alert("Product updated successfully!"); window.location="/admin/products";</script>'
        except Exception as e:
            return f'<script>alert("Error updating product: {str(e)}"); window.history.back();</script>'
    
    categories = Category.query.all()
    category_options = ""
    for cat in categories:
        selected = 'selected' if product.category_id == cat.id else ''
        category_options += f'<option value="{cat.id}" {selected}>{cat.name}</option>'
    
    return f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Edit Product - InstaMart Admin</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <style>
            body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
            .container {{ max-width: 600px; margin: 0 auto; }}
            .form-card {{ background: white; padding: 30px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
            .form-group {{ margin-bottom: 20px; }}
            label {{ display: block; margin-bottom: 8px; font-weight: 500; color: #374151; }}
            input, select, textarea {{ width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 6px; }}
            textarea {{ height: 100px; resize: vertical; }}
            .checkbox-group {{ display: flex; align-items: center; gap: 10px; }}
            .btn {{ padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }}
            .btn-primary {{ background: #3b82f6; color: white; }}
            .btn-secondary {{ background: #6b7280; color: white; }}
            .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <a href="/admin/products" class="back-btn">← Back to Products</a>
            
            <div class="form-card">
                <h2 style="margin: 0 0 20px 0;">Edit Product: {product.name}</h2>
                
                <form method="POST">
                    <div class="form-group">
                        <label for="name">Product Name</label>
                        <input type="text" id="name" name="name" value="{product.name or ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="description">Description</label>
                        <textarea id="description" name="description">{product.description or ''}</textarea>
                    </div>
                    
                    <div class="form-group">
                        <label for="price">Price (₹)</label>
                        <input type="number" id="price" name="price" step="0.01" min="0" value="{product.price or 0}" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="category_id">Category</label>
                        <select id="category_id" name="category_id">
                            <option value="">Select Category</option>
                            {category_options}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="stock">Stock Quantity</label>
                        <input type="number" id="stock" name="stock" min="0" value="{getattr(product, 'stock_quantity', 0)}" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="image_url">Image URL</label>
                        <input type="url" id="image_url" name="image_url" value="{getattr(product, 'image_url', '') or ''}">
                    </div>
                    
                    <div class="form-group">
                        <div class="checkbox-group">
                            <input type="checkbox" id="is_available" name="is_available" {"checked" if getattr(product, 'is_available', True) else ""}>
                            <label for="is_available">Available for sale</label>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 15px; margin-top: 30px;">
                        <button type="submit" class="btn btn-primary">Update Product</button>
                        <a href="/admin/products" class="btn btn-secondary">Cancel</a>
                    </div>
                </form>
            </div>
        </div>
    </body>
    </html>
    """

@app.route('/admin/products/<int:product_id>/delete', methods=['POST'])
def admin_delete_product(product_id):
    """Delete product"""
    try:
        product = Product.query.get_or_404(product_id)
        product_name = product.name
        
        db.session.delete(product)
        db.session.commit()
        
        return f'<script>alert("Product \\"{product_name}\\" deleted successfully!"); window.location="/admin/products";</script>'
    except Exception as e:
        return f'<script>alert("Error deleting product: {str(e)}"); window.history.back();</script>'

@app.route('/admin/notifications')
def admin_notifications():
    """Notification management dashboard"""
    return f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Notifications - InstaMart Admin</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
        <style>
            body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
            .container {{ max-width: 1200px; margin: 0 auto; }}
            .header {{ background: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
            .title {{ font-size: 28px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }}
            .subtitle {{ color: #64748b; }}
            .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
            .back-btn:hover {{ color: #2563eb; }}
            .notification-card {{ background: white; padding: 20px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 20px; }}
            .notification-title {{ font-weight: 600; color: #0f172a; margin-bottom: 8px; }}
            .notification-message {{ color: #64748b; }}
            .notification-meta {{ display: flex; justify-content: space-between; align-items: center; margin-top: 15px; font-size: 14px; color: #64748b; }}
            .btn-send {{ background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500; display: inline-flex; align-items: center; gap: 8px; }}
            .btn-send:hover {{ background: #059669; }}
            .notification-form {{ background: white; padding: 30px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 30px; }}
            .form-group {{ margin-bottom: 20px; }}
            .form-label {{ display: block; margin-bottom: 8px; font-weight: 500; color: #374151; }}
            .form-input {{ width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px; }}
            .form-textarea {{ width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px; min-height: 100px; resize: vertical; }}
        </style>
    </head>
    <body>
        <div class="container">
            <a href="/admin" class="back-btn">
                <i class="fas fa-arrow-left"></i>
                Back to Dashboard
            </a>
            
            <div class="header">
                <h1 class="title"><i class="fas fa-bell"></i> Notification Center</h1>
                <p class="subtitle">Send push notifications to your customers</p>
            </div>
            
            <div class="notification-form">
                <h3 style="margin-bottom: 20px; color: #0f172a; font-weight: 600;">Send New Notification</h3>
                <form action="/admin/send-notification" method="POST">
                    <div class="form-group">
                        <label class="form-label">Notification Title</label>
                        <input type="text" name="title" class="form-input" placeholder="Enter notification title" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Message</label>
                        <textarea name="message" class="form-textarea" placeholder="Enter your message here..." required></textarea>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Target Audience</label>
                        <select name="audience" class="form-input">
                            <option value="all">All Users</option>
                            <option value="active">Active Users Only</option>
                            <option value="new">New Users</option>
                        </select>
                    </div>
                    <button type="submit" class="btn-send">
                        <i class="fas fa-paper-plane"></i>
                        Send Notification
                    </button>
                </form>
            </div>
            
            <h3 style="color: #0f172a; font-weight: 600; margin-bottom: 20px;">Recent Notifications</h3>
            
            <div class="notification-card">
                <div class="notification-title">🎉 Welcome to InstaMart!</div>
                <div class="notification-message">Get instant delivery in 10 minutes. Order now and get free delivery on your first order!</div>
                <div class="notification-meta">
                    <span>Sent to: All Users</span>
                    <span>2 hours ago</span>
                </div>
            </div>
            
            <div class="notification-card">
                <div class="notification-title">🔥 Flash Sale Alert!</div>
                <div class="notification-message">50% off on all groceries! Limited time offer. Shop now before stocks run out!</div>
                <div class="notification-meta">
                    <span>Sent to: Active Users</span>
                    <span>1 day ago</span>
                </div>
            </div>
            
            <div class="notification-card">
                <div class="notification-title">📦 Your Order is Ready!</div>
                <div class="notification-message">Order #IM001 has been prepared and is ready for pickup. Expected delivery in 8 minutes.</div>
                <div class="notification-meta">
                    <span>Sent to: Individual User</span>
                    <span>3 days ago</span>
                </div>
            </div>
        </div>
    </body>
    </html>
    """

@app.route('/admin/users')
def admin_users():
    """View all users"""
    try:
        users = User.query.all()
        users_html = ""
        for user in users:
            try:
                user_id = str(user.id) if user.id else 'N/A'
                user_phone = user.phone or 'Not set'
                user_name = user.name or 'Not set'
                user_email = user.email or 'Not set'
                user_joined = user.created_at.strftime('%Y-%m-%d %H:%M') if user.created_at else 'N/A'
                user_active = '✅ Yes' if getattr(user, 'is_active', True) else '❌ No'
                
                users_html += f"""
                <tr>
                    <td>{user_id}</td>
                    <td>{user_phone}</td>
                    <td>{user_name}</td>
                    <td>{user_email}</td>
                    <td>{user_joined}</td>
                    <td>{user_active}</td>
                </tr>
                """
            except Exception as user_error:
                # Skip problematic users
                continue
        
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Users - InstaSmart Admin</title>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }}
                .container {{ max-width: 1000px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }}
                table {{ width: 100%; border-collapse: collapse; margin-top: 20px; }}
                th, td {{ padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }}
                th {{ background-color: #3498db; color: white; }}
                .back-btn {{ display: inline-block; padding: 10px 20px; background: #95a5a6; color: white; text-decoration: none; border-radius: 5px; margin-bottom: 20px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <a href="/admin" class="back-btn">← Back to Dashboard</a>
                <h1>👥 All Users ({len(users)} total)</h1>
                <table>
                    <thead>
                        <tr><th>ID</th><th>Phone</th><th>Name</th><th>Email</th><th>Joined</th><th>Active</th></tr>
                    </thead>
                    <tbody>
                        {users_html}
                    </tbody>
                </table>
            </div>
        </body>
        </html>
        """
    except Exception as e:
        return f"Error: {str(e)}", 500

@app.route('/admin/orders')
def admin_orders():
    """View all orders"""
    try:
        orders = Order.query.order_by(Order.created_at.desc()).all()
        orders_html = ""
        for order in orders:
            try:
                items_count = OrderItem.query.filter_by(order_id=order.id).count()
                address = order.delivery_address.address_line1 if order.delivery_address else 'Not set'
                
                # Safe formatting for order amount
                try:
                    order_amount = f"₹{float(order.final_amount or 0):,.0f}"
                except (ValueError, TypeError):
                    order_amount = f"₹{order.final_amount or '0'}"
                
                # Safe formatting for order ID
                order_id_display = str(order.id) if order.id else 'N/A'
                order_status = order.status or 'Unknown'
                order_date = order.created_at.strftime('%Y-%m-%d %H:%M') if order.created_at else 'N/A'
                
                orders_html += f"""
                <tr>
                    <td>{order_id_display}</td>
                    <td>{order_amount}</td>
                    <td>{order_status}</td>
                    <td>{items_count} items</td>
                    <td>{address}</td>
                    <td>{order_date}</td>
                    <td><a href="/admin/orders/{order.id}" style="color: #3b82f6; text-decoration: none; font-weight: 500;">View Details</a></td>
                </tr>
                """
            except Exception as order_error:
                # Skip problematic orders
                continue
        
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Orders - InstaSmart Admin</title>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }}
                .container {{ max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }}
                table {{ width: 100%; border-collapse: collapse; margin-top: 20px; }}
                th, td {{ padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }}
                th {{ background-color: #27ae60; color: white; }}
                .back-btn {{ display: inline-block; padding: 10px 20px; background: #95a5a6; color: white; text-decoration: none; border-radius: 5px; margin-bottom: 20px; }}
                a {{ color: #3498db; text-decoration: none; }}
            </style>
        </head>
        <body>
            <div class="container">
                <a href="/admin" class="back-btn">← Back to Dashboard</a>
                <h1>📦 All Orders ({len(orders)} total)</h1>
                <table>
                    <thead>
                        <tr><th>Order ID</th><th>Amount</th><th>Status</th><th>Items</th><th>Address</th><th>Date</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {orders_html}
                    </tbody>
                </table>
            </div>
        </body>
        </html>
        """
    except Exception as e:
        return f"Error: {str(e)}", 500

@app.route('/admin/orders/<int:order_id>')
def admin_order_details(order_id):
    """View detailed information for a specific order"""
    try:
        order = Order.query.get_or_404(order_id)
        order_items = OrderItem.query.filter_by(order_id=order.id).all()
        
        # Build order items HTML
        items_html = ""
        total_items = 0
        for item in order_items:
            try:
                product_name = item.product.name if item.product else 'Unknown Product'
                item_price = float(item.price) if item.price else 0
                item_quantity = int(item.quantity) if item.quantity else 0
                item_total = item_price * item_quantity
                total_items += item_quantity
                
                items_html += f"""
                <tr>
                    <td>
                        <div style="font-weight: 600;">{product_name}</div>
                        <div style="font-size: 12px; color: #64748b;">Product ID: {item.product_id}</div>
                    </td>
                    <td>₹{item_price:.2f}</td>
                    <td>{item_quantity}</td>
                    <td style="font-weight: 600;">₹{item_total:.2f}</td>
                </tr>
                """
            except Exception:
                continue
        
        # Customer info
        customer_name = order.user.name if order.user and hasattr(order.user, 'name') else 'Unknown'
        customer_phone = order.user.phone if order.user else 'Not provided'
        customer_email = order.user.email if order.user else 'Not provided'
        
        # Address info  
        delivery_address = "Not provided"
        if order.delivery_address:
            addr = order.delivery_address
            delivery_address = f"{addr.address_line1 or ''}<br>{addr.city or ''}, {addr.state or ''} {addr.postal_code or ''}"
        
        # Delivery partner info
        partner_info = "Not assigned"
        if hasattr(order, 'delivery_partner') and order.delivery_partner:
            partner = order.delivery_partner
            partner_info = f"{partner.name}<br><small style='color: #64748b;'>{partner.phone}</small>"
        
        return f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Order #{order.id} Details - InstaMart Admin</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
            <style>
                body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
                .container {{ max-width: 1200px; margin: 0 auto; }}
                .header {{ background: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
                .back-btn:hover {{ color: #2563eb; }}
                .order-grid {{ display: grid; grid-template-columns: 2fr 1fr; gap: 30px; }}
                .info-card {{ background: white; padding: 25px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 20px; }}
                .info-card h3 {{ margin: 0 0 20px 0; color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px; }}
                table {{ width: 100%; border-collapse: collapse; }}
                th, td {{ padding: 12px; text-align: left; border-bottom: 1px solid #f1f5f9; }}
                th {{ background: #f8fafc; font-weight: 600; color: #374151; }}
                .status-badge {{ padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }}
                .status-pending {{ background: #fef3c7; color: #92400e; }}
                .status-confirmed {{ background: #dbeafe; color: #1e40af; }}
                .status-delivered {{ background: #d1fae5; color: #065f46; }}
                .status-cancelled {{ background: #fee2e2; color: #991b1b; }}
                .btn {{ padding: 12px 20px; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }}
                .btn-primary {{ background: #3b82f6; color: white; }}
                .btn-success {{ background: #10b981; color: white; }}
            </style>
        </head>
        <body>
            <div class="container">
                <a href="/admin/orders" class="back-btn">
                    <i class="fas fa-arrow-left"></i>
                    Back to Orders
                </a>
                
                <div class="header">
                    <h1 style="margin: 0; color: #0f172a;">Order #{order.id} Details</h1>
                    <p style="margin: 5px 0 0 0; color: #64748b;">Placed on {order.created_at.strftime('%B %d, %Y at %I:%M %p') if order.created_at else 'N/A'}</p>
                    <span class="status-badge status-{order.status.replace('_', '-') if order.status else 'pending'}">
                        {order.status.replace('_', ' ').title() if order.status else 'Pending'}
                    </span>
                </div>
                
                <div class="order-grid">
                    <div>
                        <!-- Order Items -->
                        <div class="info-card">
                            <h3><i class="fas fa-shopping-cart"></i> Order Items ({total_items} items)</h3>
                            <table>
                                <thead>
                                    <tr><th>Product</th><th>Price</th><th>Quantity</th><th>Total</th></tr>
                                </thead>
                                <tbody>
                                    {items_html}
                                </tbody>
                                <tfoot>
                                    <tr style="border-top: 2px solid #e5e7eb;">
                                        <th colspan="3">Order Total</th>
                                        <th>₹{float(order.final_amount) if order.final_amount else 0:.2f}</th>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                    
                    <div>
                        <!-- Customer Info -->
                        <div class="info-card">
                            <h3><i class="fas fa-user"></i> Customer Details</h3>
                            <p><strong>Name:</strong> {customer_name}</p>
                            <p><strong>Phone:</strong> {customer_phone}</p>
                            <p><strong>Email:</strong> {customer_email}</p>
                        </div>
                        
                        <!-- Delivery Address -->
                        <div class="info-card">
                            <h3><i class="fas fa-map-marker-alt"></i> Delivery Address</h3>
                            <p>{delivery_address}</p>
                        </div>
                        
                        <!-- Order Summary -->
                        <div class="info-card">
                            <h3><i class="fas fa-receipt"></i> Order Summary</h3>
                            <p><strong>Order ID:</strong> #{order.id}</p>
                            <p><strong>Payment Method:</strong> {getattr(order, 'payment_method', 'Not specified')}</p>
                            <p><strong>Order Value:</strong> ₹{float(order.final_amount) if order.final_amount else 0:.2f}</p>
                            <p><strong>Payment Status:</strong> {getattr(order, 'payment_status', 'Pending')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>
        """
        
    except Exception as e:
        return f"""
        <html>
        <head><title>Order Details Error</title></head>
        <body style="font-family: Arial; padding: 40px; text-align: center;">
            <h2 style="color: #e74c3c;">⚠️ Order Details Error</h2>
            <p>Error loading order details: {str(e)}</p>
            <a href="/admin/orders" style="color: #3498db;">Back to Orders</a>
        </body>
        </html>
        """, 500

@app.route('/admin/database-export')
def admin_database_export():
    """Export database data in various formats"""
    try:
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Database Export - InstaSmart Admin</title>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }}
                .container {{ max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; }}
                .export-option {{ display: block; padding: 20px; margin: 10px 0; background: #3498db; color: white; text-decoration: none; border-radius: 8px; text-align: center; }}
                .export-option:hover {{ background: #2980b9; }}
                .back-btn {{ display: inline-block; padding: 10px 20px; background: #95a5a6; color: white; text-decoration: none; border-radius: 5px; margin-bottom: 20px; }}
                .info {{ background: #e8f4fd; padding: 15px; border-radius: 5px; margin: 20px 0; }}
            </style>
        </head>
        <body>
            <div class="container">
                <a href="/admin" class="back-btn">← Back to Dashboard</a>
                <h1>📥 Database Export Options</h1>
                
                <div class="info">
                    <h3>💾 Your Database File Location:</h3>
                    <p><strong>📁 C:\\Users\\ashle\\OneDrive\\Desktop\\mart\\instasmart.db</strong></p>
                    <p>You can copy this file to backup your entire database!</p>
                </div>
                
                <h3>🔧 Recommended Tools:</h3>
                
                <a href="https://sqlitebrowser.org/dl/" target="_blank" class="export-option">
                    🔥 Download DB Browser for SQLite (Best Option)
                    <div style="font-size: 0.9em; margin-top: 5px; opacity: 0.9;">
                        Professional database viewer - View, edit, export your data easily
                    </div>
                </a>
                
                <a href="/admin/export-json" class="export-option">
                    📄 Export All Data as JSON
                    <div style="font-size: 0.9em; margin-top: 5px; opacity: 0.9;">
                        Download complete database in JSON format
                    </div>
                </a>
                
                <div class="info">
                    <h3>💡 Pro Tips:</h3>
                    <ul>
                        <li><strong>DB Browser for SQLite</strong> - Best for viewing and editing data graphically</li>
                        <li><strong>JSON Export</strong> - Good for data analysis and backups</li>
                        <li><strong>Database File Copy</strong> - Complete backup of everything</li>
                        <li><strong>Web Admin</strong> - Quick daily monitoring at /admin</li>
                    </ul>
                </div>
            </div>
        </body>
        </html>
        """
    except Exception as e:
        return f"Error: {str(e)}", 500

@app.route('/admin/export-json')
def admin_export_json():
    """Export all data as JSON"""
    try:
        import json
        from datetime import datetime
        
        # Collect all data
        data = {
            'export_info': {
                'created_at': datetime.now().isoformat(),
                'database_type': 'SQLite',
                'app_name': 'InstaSmart Grocery Delivery'
            },
            'users': [user.to_dict() for user in User.query.all()],
            'orders': [order.to_dict() for order in Order.query.all()], 
            'delivery_partners': [partner.to_dict() for partner in DeliveryPartner.query.all()],
            'user_addresses': [addr.to_dict() for addr in UserAddress.query.all()],
            'order_tracking': [track.to_dict() for track in OrderTracking.query.all()]
        }
        
        response = app.response_class(
            response=json.dumps(data, indent=2, ensure_ascii=False),
            status=200,
            mimetype='application/json'
        )
        response.headers['Content-Disposition'] = f'attachment; filename=instasmart_database_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
        return response
        
    except Exception as e:
        return f"Export Error: {str(e)}", 500

@app.route('/admin/partners')
def admin_partners():
    """View all delivery partners"""
    try:
        partners = DeliveryPartner.query.all()
        partners_html = ""
        
        for partner in partners:
            try:
                partner_id = str(partner.id) if partner.id else 'N/A'
                partner_name = partner.name or 'Not set'
                partner_phone = partner.phone or 'Not set'
                partner_vehicle = partner.vehicle_details.get('type', 'Unknown') if hasattr(partner, 'vehicle_details') and partner.vehicle_details else 'Unknown'
                partner_status = 'Active' if getattr(partner, 'is_active', True) else 'Inactive'
                partner_rating = f"{partner.rating:.1f}/5.0" if hasattr(partner, 'rating') and partner.rating else 'Not rated'
                partner_location = f"{partner.current_lat}, {partner.current_lng}" if hasattr(partner, 'current_lat') and partner.current_lat else 'Not available'
                
                status_badge = 'style="background: #d1fae5; color: #10b981; padding: 4px 12px; border-radius: 20px; font-size: 12px;"' if partner_status == 'Active' else 'style="background: #fee2e2; color: #ef4444; padding: 4px 12px; border-radius: 20px; font-size: 12px;"'
                
                partners_html += f"""
                <tr>
                    <td>{partner_id}</td>
                    <td><strong>{partner_name}</strong></td>
                    <td>{partner_phone}</td>
                    <td>{partner_vehicle}</td>
                    <td><span {status_badge}>{partner_status}</span></td>
                    <td>{partner_rating}</td>
                    <td style="font-size: 12px; color: #64748b;">{partner_location}</td>
                    <td>
                        <a href="/admin/partners/{partner_id}/edit" style="background: #3b82f6; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; margin-right: 5px; text-decoration: none; display: inline-block;">
                            <i class="fas fa-edit"></i> Edit
                        </a>
                        <a href="/admin/partners/{partner_id}/track" style="background: #10b981; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; text-decoration: none; display: inline-block;">
                            <i class="fas fa-map-marker-alt"></i> Track
                        </a>
                    </td>
                </tr>
                """
            except Exception as partner_error:
                # Skip problematic partners
                continue
        
        if not partners_html:
            partners_html = """
                <tr>
                    <td colspan="8" style="text-align: center; padding: 20px; color: #64748b;">
                        No delivery partners found. 
                        <a href="#" style="color: #3b82f6; text-decoration: none;">Add your first delivery partner</a>
                    </td>
                </tr>"""
        
        return f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Delivery Partners - InstaMart Admin</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
            <style>
                body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
                .container {{ max-width: 1400px; margin: 0 auto; }}
                .header {{ background: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                .title {{ font-size: 28px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }}
                .subtitle {{ color: #64748b; }}
                .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
                .back-btn:hover {{ color: #2563eb; }}
                .add-btn {{ background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500; display: inline-flex; align-items: center; gap: 8px; float: right; }}
                .add-btn:hover {{ background: #059669; }}
                .table-container {{ background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                table {{ width: 100%; border-collapse: collapse; }}
                th {{ background: #f8fafc; padding: 16px; text-align: left; font-weight: 600; color: #374151; border-bottom: 1px solid #e5e7eb; }}
                td {{ padding: 16px; border-bottom: 1px solid #f1f5f9; }}
                tr:hover {{ background: #f8fafc; }}
                .stats {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }}
                .stat-card {{ background: white; padding: 20px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); text-align: center; }}
                .stat-number {{ font-size: 32px; font-weight: 700; color: #0f172a; }}
                .stat-label {{ color: #64748b; margin-top: 5px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <a href="/admin" class="back-btn">
                    <i class="fas fa-arrow-left"></i>
                    Back to Dashboard
                </a>
                
                <div class="header">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h1 class="title"><i class="fas fa-motorcycle"></i> Delivery Partners</h1>
                            <p class="subtitle">Manage your delivery partner network</p>
                        </div>
                        <a href="/admin/partners/add" class="add-btn">
                            <i class="fas fa-plus"></i>
                            Add New Partner
                        </a>
                    </div>
                </div>
                
                <div class="stats">
                    <div class="stat-card">
                        <div class="stat-number">{len(partners)}</div>
                        <div class="stat-label">Total Partners</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">{len([p for p in partners if getattr(p, 'is_active', True)])}</div>
                        <div class="stat-label">Active Partners</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">{len([p for p in partners if hasattr(p, 'rating') and p.rating and p.rating >= 4.5])}</div>
                        <div class="stat-label">Top Rated (4.5+)</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">0</div>
                        <div class="stat-label">Currently Delivering</div>
                    </div>
                </div>
                
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Phone</th>
                                <th>Vehicle</th>
                                <th>Status</th>
                                <th>Rating</th>
                                <th>Location</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {partners_html}
                        </tbody>
                    </table>
                </div>
            </div>
        </body>
        </html>
        """
        
    except Exception as e:
        return f"""
        <html>
        <head><title>Partners Error</title></head>
        <body style="font-family: Arial; padding: 40px; text-align: center;">
            <h2 style="color: #e74c3c;">⚠️ Partners Error</h2>
            <p>Error loading delivery partners: {str(e)}</p>
            <a href="/admin" style="color: #3498db;">Back to Dashboard</a>
        </body>
        </html>
        """, 500

@app.route('/admin/partners/add', methods=['GET', 'POST'])
def admin_add_partner():
    """Add new delivery partner"""
    if request.method == 'POST':
        try:
            data = request.form
            new_partner = DeliveryPartner(
                name=data.get('name'),
                phone=data.get('phone'),
                email=data.get('email'),
                vehicle_type=data.get('vehicle_type'),
                vehicle_number=data.get('vehicle_number'),
                is_active=True,
                rating=5.0
            )
            
            db.session.add(new_partner)
            db.session.commit()
            
            return f'<script>alert("Partner added successfully!"); window.location="/admin/partners";</script>'
        except Exception as e:
            return f'<script>alert("Error adding partner: {str(e)}"); window.history.back();</script>'
    
    return f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Add Delivery Partner - InstaMart Admin</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
        <style>
            body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
            .container {{ max-width: 600px; margin: 0 auto; }}
            .form-card {{ background: white; padding: 30px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
            .form-group {{ margin-bottom: 20px; }}
            label {{ display: block; margin-bottom: 8px; font-weight: 500; color: #374151; }}
            input, select, textarea {{ width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; }}
            input:focus, select:focus, textarea:focus {{ outline: none; border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }}
            .btn {{ padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }}
            .btn-primary {{ background: #3b82f6; color: white; }}
            .btn-secondary {{ background: #6b7280; color: white; }}
            .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
        </style>
    </head>
    <body>
        <div class="container">
            <a href="/admin/partners" class="back-btn">
                <i class="fas fa-arrow-left"></i>
                Back to Partners
            </a>
            
            <div class="form-card">
                <h2 style="margin: 0 0 20px 0; color: #0f172a;">Add New Delivery Partner</h2>
                
                <form method="POST">
                    <div class="form-group">
                        <label for="name">Full Name *</label>
                        <input type="text" id="name" name="name" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="phone">Phone Number *</label>
                        <input type="tel" id="phone" name="phone" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="email">Email Address</label>
                        <input type="email" id="email" name="email">
                    </div>
                    
                    <div class="form-group">
                        <label for="vehicle_type">Vehicle Type *</label>
                        <select id="vehicle_type" name="vehicle_type" required>
                            <option value="">Select Vehicle Type</option>
                            <option value="motorcycle">Motorcycle</option>
                            <option value="scooter">Scooter</option>
                            <option value="bicycle">Bicycle</option>
                            <option value="car">Car</option>
                            <option value="van">Van</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="vehicle_number">Vehicle Number *</label>
                        <input type="text" id="vehicle_number" name="vehicle_number" placeholder="e.g., DL 01 AB 1234" required>
                    </div>
                    
                    <div class="form-group">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-plus"></i>
                            Add Partner
                        </button>
                        <a href="/admin/partners" class="btn btn-secondary">
                            <i class="fas fa-times"></i>
                            Cancel
                        </a>
                    </div>
                </form>
            </div>
        </div>
    </body>
    </html>
    """

@app.route('/admin/partners/<int:partner_id>/edit', methods=['GET', 'POST'])
def admin_edit_partner(partner_id):
    """Edit delivery partner details"""
    partner = DeliveryPartner.query.get_or_404(partner_id)
    
    if request.method == 'POST':
        try:
            data = request.form
            partner.name = data.get('name')
            partner.phone = data.get('phone')
            partner.email = data.get('email')
            partner.vehicle_type = data.get('vehicle_type')
            partner.vehicle_number = data.get('vehicle_number')
            partner.license_number = data.get('license_number')
            partner.is_active = data.get('is_active') == 'on'
            
            db.session.commit()
            return f'<script>alert("Partner updated successfully!"); window.location="/admin/partners";</script>'
        except Exception as e:
            return f
    return f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Edit Partner - InstaMart Admin</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
        <style>
            body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
            .container {{ max-width: 600px; margin: 0 auto; }}
            .form-card {{ background: white; padding: 30px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
            .form-group {{ margin-bottom: 20px; }}
            label {{ display: block; margin-bottom: 8px; font-weight: 500; color: #374151; }}
            input, select {{ width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; }}
            .checkbox-group {{ display: flex; align-items: center; gap: 10px; }}
            .btn {{ padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }}
            .btn-primary {{ background: #3b82f6; color: white; }}
            .btn-secondary {{ background: #6b7280; color: white; }}
            .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
        </style>
    </head>
    <body>
        <div class="container">
            <a href="/admin/partners" class="back-btn">
                <i class="fas fa-arrow-left"></i>
                Back to Partners
            </a>
            
            <div class="form-card">
                <h2 style="margin: 0 0 20px 0; color: #0f172a;">Edit Partner: {partner.name}</h2>
                
                <form method="POST">
                    <div class="form-group">
                        <label for="name">Full Name</label>
                        <input type="text" id="name" name="name" value="{partner.name or ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="phone">Phone Number</label>
                        <input type="tel" id="phone" name="phone" value="{partner.phone or ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="email">Email Address</label>
                        <input type="email" id="email" name="email" value="{getattr(partner, 'email', '') or ''}">
                    </div>
                    
                    <div class="form-group">
                        <label for="vehicle_type">Vehicle Type</label>
                        <select id="vehicle_type" name="vehicle_type" required>
                            <option value="motorcycle" {"selected" if getattr(partner, 'vehicle_type', '') == 'motorcycle' else ""}>Motorcycle</option>
                            <option value="scooter" {"selected" if getattr(partner, 'vehicle_type', '') == 'scooter' else ""}>Scooter</option>
                            <option value="bicycle" {"selected" if getattr(partner, 'vehicle_type', '') == 'bicycle' else ""}>Bicycle</option>
                            <option value="car" {"selected" if getattr(partner, 'vehicle_type', '') == 'car' else ""}>Car</option>
                            <option value="van" {"selected" if getattr(partner, 'vehicle_type', '') == 'van' else ""}>Van</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="vehicle_number">Vehicle Number</label>
                        <input type="text" id="vehicle_number" name="vehicle_number" value="{getattr(partner, 'vehicle_number', '') or ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="license_number">License Number</label>
                        <input type="text" id="license_number" name="license_number" value="{getattr(partner, 'license_number', '') or ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <div class="checkbox-group">
                            <input type="chex; gap: 15px; margin-top: 30px;">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i>
                            Update Partner
                        </button>
                        <a href="/admin/partners" class="btn btn-secondary">
                            <i class="fas fa-times"></i>
                            Cancel
                        </a>
                    </div>
                </form>
            </div>
        </div>
    </body>
    </html>
    """

@app.route('/admin/partners/<int:partner_id>/track')
def admin_track_partner(partner_id):
    """Track delivery partner location and orders"""
    try:
        partner = DeliveryPartner.query.get_or_404(partner_id)
        
        # Get partner's current orders
        current_orders = Order.query.filter_by(delivery_partner_id=partner.id).filter(
            ~Order.status.in_(['delivered', 'cancelled'])
        ).all()
        
        orders_html = ""
        for order in current_orders:
            try:
                customer_phone = order.user.phone if order.user else 'Unknown'
                order_address = order.delivery_address.address_line1 if order.delivery_address else 'Address not set'
                order_amount = f"₹{{float(order.final_amount):,.0f}}" if order.final_amount else '₹0'
                
                orders_html += f"""
                <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin-bottom: 10px; border-left: 4px solid #3b82f6;">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div>
                            <h4 style="margin: 0 0 5px 0;">Order #{order.id}</h4>
                            <p style="margin: 0; color: #64748b; font-size: 14px;">Customer: {customer_phone}</p>
                            <p style="margin: 0; color: #64748b; font-size: 14px;">Address: {order_address}</p>
                        </div>
                        <div style="text-align: right;">
                            <span style="background: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 12px; font-size: 12px;">
                                {order.status.replace('_', ' ').title()}
                            </span>
                            <p style="margin: 5px 0 0 0; font-weight: 600;">{order_amount}</p>
                        </div>
                    </div>
                </div>
                """
            except Exception:
                continue
        
        if not orders_html:
            orders_html = """
            <div style="text-align: center; padding: 40px; color: #64748b;">
                <i class="fas fa-box" style="font-size: 48px; margin-bottom: 15px;"></i>
                <h3>No Active Orders</h3>
                <p>This partner is currently not assigned to any active deliveries.</p>
            </div>
            """
        
        return f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Track {partner.name} - InstaMart Admin</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
            <style>
                body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
                .container {{ max-width: 900px; margin: 0 auto; }}
                .header {{ background: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
                .info-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }}
                .info-card {{ background: white; padding: 25px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                .info-card h3 {{ margin: 0 0 15px 0; color: #0f172a; }}
                .status-active {{ color: #10b981; font-weight: 600; }}
                .status-inactive {{ color: #ef4444; font-weight: 600; }}
            </style>
            <script>
                // Auto-refresh every 30 seconds for live tracking
                setTimeout(function(){{ location.reload(); }}, 30000);
            </script>
        </head>
        <body>
            <div class="container">
                <a href="/admin/partners" class="back-btn">
                    <i class="fas fa-arrow-left"></i>
                    Back to Partners
                </a>
                
                <div class="header">
                    <h1 style="margin: 0; color: #0f172a;">
                        <i class="fas fa-map-marker-alt" style="color: #10b981;"></i>
                        Tracking: {partner.name}
                    </h1>
                    <p style="margin: 10px 0 0 0; color: #64748b;">Real-time partner location and order status</p>
                    <span class="{"status-active" if getattr(partner, 'is_active', True) else "status-inactive"}">
                        {"● ACTIVE" if getattr(partner, 'is_active', True) else "● INACTIVE"}
                    </span>
                </div>
                
                <div class="info-grid">
                    <div class="info-card">
                        <h3><i class="fas fa-user"></i> Partner Information</h3>
                        <p><strong>Name:</strong> {partner.name}</p>
                        <p><strong>Phone:</strong> {partner.phone or 'Not provided'}</p>
                        <p><strong>Vehicle:</strong> {getattr(partner, 'vehicle_type', 'Unknown').title()} ({getattr(partner, 'vehicle_number', 'N/A')})</p>
                        <p><strong>Rating:</strong> {getattr(partner, 'rating', 5.0):.1f}/5.0</p>
                        <p><strong>Current Location:</strong> {f"{partner.current_lat:.6f}, {partner.current_lng:.6f}" if hasattr(partner, 'current_lat') and partner.current_lat else 'Location not available'}</p>
                    </div>
                    
                    <div class="info-card">
                        <h3><i class="fas fa-chart-bar"></i> Performance Stats</h3>
                        <p><strong>Total Deliveries:</strong> {len(Order.query.filter_by(delivery_partner_id=partner.id, status='delivered').all())}</p>
                        <p><strong>Active Orders:</strong> {len(current_orders)}</p>
                        <p><strong>Average Rating:</strong> {getattr(partner, 'rating', 5.0):.1f}/5.0</p>
                        <p><strong>Status:</strong> <span class="{"status-active" if getattr(partner, 'is_active', True) else "status-inactive"}">{"Active" if getattr(partner, 'is_active', True) else "Inactive"}</span></p>
                    </div>
                </div>
                
                <div class="info-card" style="margin-top: 30px;">itude:.6f, {partner.current_longitude:.6f}" if hasattr(partner, 'current_latitude') and partner.current_latitude
                    <h3><i class="fas fa-truck"></i> Current Orders ({len(current_orders)})</h3>
                    {orders_html}
                </div>
            </div>
        </body>
        </html>
        """
        
    except Exception as e:
        return f"""
        <html>
        <head><title>Tracking Error</title></head>
        <body style="font-family: Arial; padding: 40px; text-align: center;">
            <h2 style="color: #e74c3c;">⚠️ Tracking Error</h2>
            <p>Error loading partner tracking: {str(e)}</p>
            <a href="/admin/partners" style="color: #3498db;">Back to Partners</a>
        </body>
        </html>
        """, 500

@app.route('/admin/tracking')
def admin_tracking():
    """Live tracking dashboard"""
    try:
        # Get active orders with tracking
        active_orders = Order.query.filter(~Order.status.in_(['delivered', 'cancelled'])).all()
        tracking_data = []
        
        for order in active_orders:
            try:
                tracking_info = OrderTracking.query.filter_by(order_id=order.id).first()
                if tracking_info:
                    tracking_data.append({
                        'order_id': order.id,
                        'customer_phone': order.user.phone if order.user else 'Unknown',
                        'status': order.status,
                        'partner_name': order.delivery_partner.name if order.delivery_partner else 'Not assigned',
                        'current_lat': tracking_info.current_lat or 0,
                        'current_lng': tracking_info.current_lng or 0,
                        'estimated_time': '5-10 min',
                        'last_updated': tracking_info.last_updated.strftime('%H:%M:%S') if tracking_info.last_updated else 'N/A'
                    })
            except Exception:
                continue
        
        tracking_cards = ""
        for tracking in tracking_data:
            status_color = {
                'confirmed': '#3b82f6',
                'preparing': '#f59e0b', 
                'picked_up': '#8b5cf6',
                'out_for_delivery': '#ef4444'
            }.get(tracking['status'].lower(), '#64748b')
            
            tracking_cards += f"""
            <div class="tracking-card" style="background: white; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <h3 style="margin: 0; color: #0f172a;">Order #{tracking['order_id']}</h3>
                    <span style="background: {status_color}; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500;">
                        {tracking['status'].title()}
                    </span>
                </div>
                <p style="margin: 8px 0; color: #64748b;"><strong>Customer:</strong> {tracking['customer_phone']}</p>
                <p style="margin: 8px 0; color: #64748b;"><strong>Partner:</strong> {tracking['partner_name']}</p>
                <p style="margin: 8px 0; color: #64748b;"><strong>ETA:</strong> {tracking['estimated_time']}</p>
                <p style="margin: 8px 0; color: #64748b;"><strong>Last Updated:</strong> {tracking['last_updated']}</p>
                <div style="margin-top: 15px;">
                    <button style="background: #10b981; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-right: 8px;">
                        <i class="fas fa-map"></i> View on Map
                    </button>
                    <button style="background: #3b82f6; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
                        <i class="fas fa-phone"></i> Call Customer
                    </button>
                </div>
            </div>
            """
        
        if not tracking_cards:
            tracking_cards = """
            <div style="background: white; border-radius: 12px; padding: 40px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                <i class="fas fa-map-marker-alt" style="font-size: 48px; color: #d1d5db; margin-bottom: 16px;"></i>
                <h3 style="color: #64748b; margin-bottom: 8px;">No Active Deliveries</h3>
                <p style="color: #9ca3af;">All orders have been delivered or there are no active orders to track.</p>
            </div>
            """
        
        return f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Live Tracking - InstaMart Admin</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
            <style>
                body {{ font-family: 'Inter', sans-serif; background: #f8fafc; margin: 0; padding: 20px; }}
                .container {{ max-width: 1400px; margin: 0 auto; }}
                .header {{ background: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }}
                .title {{ font-size: 28px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }}
                .subtitle {{ color: #64748b; }}
                .back-btn {{ display: inline-flex; align-items: center; gap: 8px; color: #3b82f6; text-decoration: none; margin-bottom: 20px; font-weight: 500; }}
                .back-btn:hover {{ color: #2563eb; }}
                .tracking-grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); gap: 20px; }}
                .stats {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }}
                .stat-card {{ background: white; padding: 20px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); text-align: center; }}
                .stat-number {{ font-size: 32px; font-weight: 700; color: #0f172a; }}
                .stat-label {{ color: #64748b; margin-top: 5px; }}
                .live-indicator {{ display: inline-flex; align-items: center; gap: 8px; color: #10b981; font-weight: 600; }}
                .pulse {{ width: 8px; height: 8px; border-radius: 50%; background: #10b981; animation: pulse 2s infinite; }}
                @keyframes pulse {{ 0% {{ transform: scale(0.95); opacity: 1; }} 70% {{ transform: scale(1); opacity: 0.5; }} 100% {{ transform: scale(0.95); opacity: 1; }} }}
            </style>
        </head>
        <body>
            <div class="container">
                <a href="/admin" class="back-btn">
                    <i class="fas fa-arrow-left"></i>
                    Back to Dashboard
                </a>
                
                <div class="header">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h1 class="title"><i class="fas fa-map-marker-alt"></i> Live Order Tracking</h1>
                            <p class="subtitle">Real-time delivery monitoring</p>
                        </div>
                        <div class="live-indicator">
                            <span class="pulse"></span>
                            LIVE
                        </div>
                    </div>
                </div>
                
                <div class="stats">
                    <div class="stat-card">
                        <div class="stat-number">{len(tracking_data)}</div>
                        <div class="stat-label">Active Deliveries</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">{len([t for t in tracking_data if t['status'].lower() == 'out_for_delivery'])}</div>
                        <div class="stat-label">Out for Delivery</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">{len([t for t in tracking_data if t['status'].lower() == 'preparing'])}</div>
                        <div class="stat-label">Being Prepared</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">0</div>
                        <div class="stat-label">Delayed Orders</div>
                    </div>
                </div>
                
                <div class="tracking-grid">
                    {tracking_cards}
                </div>
                
                <script>
                    // Auto-refresh every 30 seconds
                    setTimeout(() => {{
                        window.location.reload();
                    }}, 30000);
                </script>
            </div>
        </body>
        </html>
        """
        
    except Exception as e:
        return f"""
        <html>
        <head><title>Tracking Error</title></head>
        <body style="font-family: Arial; padding: 40px; text-align: center;">
            <h2 style="color: #e74c3c;">⚠️ Tracking Error</h2>
            <p>Error loading live tracking: {str(e)}</p>
            <a href="/admin" style="color: #3498db;">Back to Dashboard</a>
        </body>
        </html>
        """, 500

# AI Recommendations API Endpoints
@app.route('/api/ai/recommendations', methods=['POST'])
def get_ai_recommendations():
    try:
        data = request.json
        user_id = data.get('user_id')
        recommendation_type = data.get('type', 'personalized')
        limit = data.get('limit', 10)
        context = data.get('context', {})
        
        # Get all products
        products = Product.query.all()
        products_data = [product.to_dict() for product in products]
        
        # Simple AI recommendation logic (can be enhanced with ML models)
        recommendations = []
        
        if recommendation_type == 'personalized':
            # Get user's order history for personalization
            if user_id:
                user_orders = Order.query.filter_by(user_id=user_id).all()
                user_categories = set()
                for order in user_orders:
                    for item in order.items:
                        if item.product:
                            user_categories.add(item.product.category)
                
                # Recommend products from preferred categories
                for product in products:
                    if product.category in user_categories:
                        recommendations.append({
                            **product.to_dict(),
                            'recommendation_score': 0.8,
                            'reason': f'Popular in {product.category}'
                        })
            
            # Add highly rated products
            high_rated = [p for p in products if (p.rating or 0) >= 4.5]
            for product in high_rated[:5]:
                if product.id not in [r['id'] for r in recommendations]:
                    recommendations.append({
                        **product.to_dict(),
                        'recommendation_score': 0.7,
                        'reason': 'Highly rated'
                    })
        
        elif recommendation_type == 'cart_completion':
            cart_items = context.get('cart_items', [])
            cart_categories = [item.get('category') for item in cart_items]
            
            # Complementary products logic
            complementary_map = {
                'Vegetables': ['Fruits', 'Dairy'],
                'Fruits': ['Vegetables', 'Dairy'],
                'Dairy': ['Bread & Bakery', 'Beverages'],
                'Meat': ['Vegetables', 'Spices'],
                'Snacks': ['Beverages']
            }
            
            for product in products:
                for cart_category in cart_categories:
                    if (cart_category in complementary_map and 
                        product.category in complementary_map[cart_category]):
                        if product.id not in [item.get('id') for item in cart_items]:
                            recommendations.append({
                                **product.to_dict(),
                                'suggestion_score': 0.9,
                                'reason': 'Goes well with your cart'
                            })
        
        elif recommendation_type == 'trending':
            # Sort by rating and stock availability
            trending = sorted(products, key=lambda x: x.rating or 0, reverse=True)
            for product in trending[:limit]:
                recommendations.append({
                    **product.to_dict(),
                    'recommendation_score': product.rating or 0,
                    'reason': 'Trending now'
                })
        
        # Sort and limit results
        recommendations = recommendations[:limit]
        
        return jsonify({
            'success': True,
            'recommendations': recommendations,
            'total': len(recommendations),
            'type': recommendation_type
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/track_behavior', methods=['POST'])
def track_user_behavior():
    try:
        data = request.json
        user_id = data.get('user_id')
        action = data.get('action')
        behavior_data = data.get('data')
        
        # Store behavior data (in a real app, you'd save to database)
        # For now, we'll just return success
        
        return jsonify({
            'success': True,
            'message': 'Behavior tracked successfully'
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/search_suggestions', methods=['POST'])
def get_search_suggestions():
    try:
        data = request.json
        query = data.get('query', '').lower()
        limit = data.get('limit', 8)
        
        if not query:
            return jsonify({'suggestions': []})
        
        products = Product.query.all()
        suggestions = []
        
        # Product name matches
        for product in products:
            if query in product.name.lower():
                suggestions.append({
                    'type': 'product',
                    'text': product.name,
                    'product': product.to_dict(),
                    'reason': 'Product match'
                })
        
        # Category matches
        categories = list(set([p.category for p in products]))
        for category in categories:
            if query in category.lower():
                suggestions.append({
                    'type': 'category',
                    'text': category,
                    'reason': 'Category match'
                })
        
        return jsonify({
            'success': True,
            'suggestions': suggestions[:limit]
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/user_insights/<int:user_id>', methods=['GET'])
def get_user_insights(user_id):
    try:
        # Get user's order history
        orders = Order.query.filter_by(user_id=user_id).all()
        
        # Calculate insights
        total_orders = len(orders)
        total_spent = sum(order.total_amount for order in orders)
        
        # Favorite categories
        category_count = {}
        for order in orders:
            for item in order.items:
                if item.product:
                    category = item.product.category
                    category_count[category] = category_count.get(category, 0) + 1
        
        favorite_categories = sorted(category_count.items(), key=lambda x: x[1], reverse=True)[:3]
        
        # Shopping patterns (time-based)
        shopping_times = {}
        for order in orders:
            hour = order.order_date.hour
            time_slot = 'morning' if hour < 12 else 'afternoon' if hour < 17 else 'evening'
            shopping_times[time_slot] = shopping_times.get(time_slot, 0) + 1
        
        # Average rating of purchased products
        total_rating = 0
        rated_products = 0
        for order in orders:
            for item in order.items:
                if item.product and item.product.rating:
                    total_rating += item.product.rating
                    rated_products += 1
        
        avg_rating = total_rating / rated_products if rated_products > 0 else 0
        
        insights = {
            'total_orders': total_orders,
            'total_spent': total_spent,
            'favorite_categories': [{'category': cat, 'count': count} for cat, count in favorite_categories],
            'shopping_patterns': shopping_times,
            'average_rating': round(avg_rating, 1)
        }
        
        return jsonify({
            'success': True,
            'insights': insights
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Push Notifications API Endpoints
@app.route('/api/push/subscribe', methods=['POST'])
def subscribe_to_push():
    try:
        data = request.json
        user_id = data.get('userId')
        subscription = data.get('subscription')
        device_info = data.get('deviceInfo', {})
        
        if not user_id or not subscription:
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
        # Store subscription in database (simplified)
        # In a real app, you would store this in a PushSubscription table
        subscription_data = {
            'user_id': user_id,
            'endpoint': subscription.get('endpoint'),
            'keys': subscription.get('keys', {}),
            'device_info': device_info,
            'created_at': datetime.now(),
            'active': True
        }
        
        # For now, just return success
        return jsonify({
            'success': True,
            'message': 'Successfully subscribed to push notifications',
            'subscriptionId': f"sub_{user_id}_{datetime.now().timestamp()}"
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/push/send', methods=['POST'])
def send_push_notification():
    try:
        data = request.json
        user_id = data.get('user_id')
        notification_type = data.get('type', 'general')
        title = data.get('title')
        body = data.get('body')
        notification_data = data.get('data', {})
        
        if not user_id or not title:
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
        # In a real app, you would:
        # 1. Get user's push subscriptions from database
        # 2. Use a service like FCM, OneSignal, or Web Push libraries
        # 3. Send the notification to all user's devices
        
        # For demo purposes, we'll just store the notification
        notification_record = {
            'user_id': user_id,
            'type': notification_type,
            'title': title,
            'body': body,
            'data': notification_data,
            'sent_at': datetime.now(),
            'status': 'sent'
        }
        
        return jsonify({
            'success': True,
            'message': 'Push notification sent successfully',
            'notificationId': f"notif_{user_id}_{datetime.now().timestamp()}"
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/notifications/<int:user_id>/pending', methods=['GET'])
def get_pending_notifications(user_id):
    try:
        # In a real app, this would fetch from database
        # For demo, return mock pending notifications
        pending_notifications = []
        
        # Check if there are any recent orders that need notifications
        recent_orders = Order.query.filter_by(user_id=user_id)\
            .filter(Order.order_date >= datetime.now() - timedelta(hours=24))\
            .all()
        
        for order in recent_orders:
            if order.status == 'PICKED_UP':
                pending_notifications.append({
                    'template': 'orderPickedUp',
                    'data': {
                        'orderId': order.order_id,
                        'partnerName': order.delivery_partner.name if order.delivery_partner else 'Delivery Partner',
                        'eta': '5-8'
                    }
                })
            elif order.status == 'DELIVERED' and not hasattr(order, 'notification_sent'):
                pending_notifications.append({
                    'template': 'orderDelivered',
                    'data': {
                        'orderId': order.order_id,
                        'total': str(order.total_amount)
                    }
                })
        
        return jsonify(pending_notifications)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/notifications/track', methods=['POST'])
def track_notification():
    try:
        data = request.json
        tracking_id = data.get('trackingId')
        action = data.get('action')
        timestamp = data.get('timestamp')
        
        # Store notification tracking data
        tracking_record = {
            'tracking_id': tracking_id,
            'action': action,
            'timestamp': timestamp,
            'recorded_at': datetime.now()
        }
        
        return jsonify({'success': True, 'message': 'Tracking recorded'})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/push/test/<int:user_id>', methods=['POST'])
def send_test_push(user_id):
    try:
        data = request.json
        test_type = data.get('type', 'order_delivered')
        
        # Test notification templates
        test_notifications = {
            'order_delivered': {
                'title': '🎉 Order Delivered!',
                'body': 'Your order #TEST123 has been delivered successfully. Enjoy your groceries!',
                'data': {
                    'type': 'order-delivered',
                    'orderId': 'TEST123',
                    'trackingId': f'track_{user_id}_{datetime.now().timestamp()}'
                }
            },
            'price_alert': {
                'title': '💰 Price Drop Alert',
                'body': 'Organic Bananas is now ₹45 (was ₹60). Save ₹15!',
                'data': {
                    'type': 'price-alert',
                    'productId': 'ban001',
                    'trackingId': f'track_{user_id}_{datetime.now().timestamp()}'
                }
            },
            'order_pickup': {
                'title': '🚚 Order Picked Up',
                'body': 'Your order #TEST124 is out for delivery. Arriving in 5 minutes.',
                'data': {
                    'type': 'order-pickup',
                    'orderId': 'TEST124',
                    'trackingId': f'track_{user_id}_{datetime.now().timestamp()}'
                }
            }
        }
        
        notification = test_notifications.get(test_type, test_notifications['order_delivered'])
        
        return jsonify({
            'success': True,
            'notification': notification,
            'message': 'Test notification data prepared'
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Test endpoint to create a sample order for demo
@app.route('/api/test/create-order', methods=['POST'])
def create_test_order():
    """Create a test order for demo purposes"""
    try:
        # Get or create test user
        user = User.query.filter_by(phone='+919876543213').first()
        if not user:
            user = User(phone='+919876543213', name='Test Customer')
            db.session.add(user)
            db.session.flush()
        
        # Create test order
        order_id = f'ORD{int(datetime.now().timestamp())}'
        order = Order(
            id=order_id,
            user_id=user.id,
            status='PLACED',
            total_amount=185.0,
            final_amount=185.0,
            estimated_delivery=datetime.now() + timedelta(minutes=10)
        )
        db.session.add(order)
        
        # Add test order items
        test_items = [1, 3, 5]  # Sample product IDs
        for product_id in test_items:
            order_item = OrderItem(
                order_id=order_id,
                product_id=product_id,
                quantity=1,
                price=40.0 + product_id * 20,
                total_amount=40.0 + product_id * 20
            )
            db.session.add(order_item)
        
        # Update stock
        for product_id in test_items:
            product = Product.query.get(product_id)
            if product and product.stock_quantity > 0:
                product.stock_quantity -= 1
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Test order created successfully',
            'order_id': order_id,
            'amount': 185.0
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
@app.route('/api/admin/realtime-stats')
def get_realtime_admin_stats():
    """Get real-time statistics for admin dashboard"""
    try:
        # Get current statistics
        total_orders = Order.query.count()
        total_users = User.query.count()
        total_revenue = db.session.query(db.func.sum(Order.final_amount)).scalar() or 0
        active_partners = DeliveryPartner.query.filter_by(is_available=True).count()
        total_products = Product.query.count()
        
        # Recent orders (last 10)
        recent_orders = Order.query.order_by(Order.created_at.desc()).limit(10).all()
        
        # Today's stats
        today = datetime.now().date()
        today_orders = Order.query.filter(db.func.date(Order.created_at) == today).count()
        today_revenue = db.session.query(db.func.sum(Order.final_amount)).filter(db.func.date(Order.created_at) == today).scalar() or 0
        
        # Status breakdown
        order_statuses = db.session.query(Order.status, db.func.count(Order.status)).group_by(Order.status).all()
        
        return jsonify({
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'data': {
                'total_orders': total_orders,
                'total_users': total_users,
                'total_revenue': float(total_revenue),
                'active_partners': active_partners,
                'total_products': total_products,
                'today_orders': today_orders,
                'today_revenue': float(today_revenue),
                'recent_orders': [{
                    'id': order.id,
                    'user_phone': order.user.phone if order.user else 'Unknown',
                    'amount': order.final_amount,
                    'status': order.status,
                    'created_at': order.created_at.strftime('%H:%M:%S'),
                    'items_count': len(order.items)
                } for order in recent_orders],
                'order_statuses': {status: count for status, count in order_statuses}
            }
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

def initialize_sample_data():
    """Initialize database with sample data"""
    try:
        # Check if data already exists - skip if data is present
        if Category.query.count() > 0 or Product.query.count() > 0 or DeliveryPartner.query.count() > 0:
            print('📊 Sample data already exists, skipping initialization')
            return

        # Add Categories
        categories_data = [
            {'name': 'Fruits & Vegetables', 'slug': 'fruits-vegetables', 'description': 'Fresh fruits and vegetables'},
            {'name': 'Dairy & Breakfast', 'slug': 'dairy-breakfast', 'description': 'Milk, eggs, bread and breakfast items'},
            {'name': 'Munchies', 'slug': 'munchies', 'description': 'Snacks, chips and munchies'},
            {'name': 'Cold Drinks & Juices', 'slug': 'cold-drinks', 'description': 'Beverages, juices and cold drinks'},
            {'name': 'Instant & Frozen Food', 'slug': 'instant-frozen', 'description': 'Ready to eat and frozen food'},
            {'name': 'Tea, Coffee & Health Drinks', 'slug': 'tea-coffee', 'description': 'Tea, coffee and health drinks'},
            {'name': 'Bakery & Biscuits', 'slug': 'bakery-biscuits', 'description': 'Fresh bakery items and biscuits'},
            {'name': 'Sweet Tooth', 'slug': 'sweet-tooth', 'description': 'Chocolates, candies and sweets'}
        ]
        
        for cat_data in categories_data:
            category = Category(**cat_data)
            db.session.add(category)
        
        db.session.flush()  # Get category IDs
        
        # Add Sample Products  
        products_data = [
            # Fruits & Vegetables (category_id: 1)
            {'name': 'Fresh Bananas', 'price': 40.0, 'unit': '1 dozen', 'category_id': 1, 'stock_quantity': 50, 'description': 'Fresh ripe bananas'},
            {'name': 'Red Apples', 'price': 120.0, 'unit': '1 kg', 'category_id': 1, 'stock_quantity': 30, 'description': 'Crispy red apples'},
            {'name': 'Fresh Tomatoes', 'price': 35.0, 'unit': '1 kg', 'category_id': 1, 'stock_quantity': 25, 'description': 'Farm fresh tomatoes'},
            {'name': 'Green Capsicum', 'price': 60.0, 'unit': '500g', 'category_id': 1, 'stock_quantity': 20, 'description': 'Fresh green bell pepper'},
            
            # Dairy & Breakfast (category_id: 2)  
            {'name': 'Amul Milk', 'price': 28.0, 'unit': '500ml', 'category_id': 2, 'stock_quantity': 40, 'description': 'Fresh full cream milk'},
            {'name': 'Brown Bread', 'price': 35.0, 'unit': '1 pack', 'category_id': 2, 'stock_quantity': 15, 'description': 'Healthy brown bread'},
            {'name': 'Farm Eggs', 'price': 75.0, 'unit': '6 pieces', 'category_id': 2, 'stock_quantity': 25, 'description': 'Fresh farm eggs'},
            
            # Munchies (category_id: 3)
            {'name': 'Lays Classic', 'price': 20.0, 'unit': '1 pack', 'category_id': 3, 'stock_quantity': 60, 'description': 'Classic salted potato chips'},
            {'name': 'Kurkure Masala', 'price': 20.0, 'unit': '1 pack', 'category_id': 3, 'stock_quantity': 45, 'description': 'Crunchy corn snacks'},
            {'name': 'Haldiram Bhujia', 'price': 95.0, 'unit': '400g', 'category_id': 3, 'stock_quantity': 20, 'description': 'Spicy gram flour noodles'},
            
            # Cold Drinks (category_id: 4)
            {'name': 'Coca Cola', 'price': 40.0, 'unit': '750ml', 'category_id': 4, 'stock_quantity': 35, 'description': 'Classic Coca Cola'},
            {'name': 'Fresh Orange Juice', 'price': 60.0, 'unit': '500ml', 'category_id': 4, 'stock_quantity': 25, 'description': 'Freshly squeezed orange juice'},
            {'name': 'Mountain Dew', 'price': 40.0, 'unit': '750ml', 'category_id': 4, 'stock_quantity': 30, 'description': 'Citrus flavored drink'}
        ]
        
        for prod_data in products_data:
            product = Product(**prod_data)
            db.session.add(product)
        
        # Add Sample Delivery Partners (check for existing first)
        partners_data = [
            {'name': 'Rahul Kumar', 'phone': '+919876543210', 'vehicle_type': 'bike', 'vehicle_number': 'DL01AB1234', 'rating': 4.8, 'total_deliveries': 145, 'is_available': True, 'current_latitude': 28.7041, 'current_longitude': 77.1025},
            {'name': 'Amit Singh', 'phone': '+919876543211', 'vehicle_type': 'bike', 'vehicle_number': 'DL01AB5678', 'rating': 4.6, 'total_deliveries': 98, 'is_available': True, 'current_latitude': 28.7041, 'current_longitude': 77.1025},
            {'name': 'Priya Sharma', 'phone': '+919876543212', 'vehicle_type': 'bicycle', 'vehicle_number': 'DL01BC9012', 'rating': 4.9, 'total_deliveries': 203, 'is_available': False, 'current_latitude': 28.7041, 'current_longitude': 77.1025}
        ]
        
        for partner_data in partners_data:
            # Check if partner with this phone already exists
            existing_partner = DeliveryPartner.query.filter_by(phone=partner_data['phone']).first()
            if not existing_partner:
                partner = DeliveryPartner(**partner_data)
                db.session.add(partner)
        
        db.session.commit()
        print('✅ Sample data initialized successfully')
        
    except Exception as e:
        print(f'⚠️ Sample data initialization failed: {str(e)}')
        db.session.rollback()

if __name__ == '__main__':
    # Initialize database with sample data on startup
    with app.app_context():
        try:
            db.create_all()
            # Add sample data if database is empty
            if Category.query.count() == 0:
                initialize_sample_data()
        except Exception as e:
            print(f'⚠️ Database initialization error: {str(e)}')
    
    PORT = int(os.getenv('PORT', 8000))
    print(f'\n🚀 Rapidmart Python Backend Server')
    print(f'===============================')
    print(f'✅ Server is running on http://localhost:{PORT}')
    print(f'✅ API endpoints available at http://localhost:{PORT}/api')
    print(f'✅ Health check: http://localhost:{PORT}/health')
    
    if twilio_client:
        print(f'✅ Twilio OTP service: ENABLED')
    else:
        print(f'⚠️  Twilio OTP service: DISABLED (using mock mode)')
        print(f'   Configure .env file with Twilio credentials to enable')
    
    print(f'\n📱 OTP Endpoints:')
    print(f'   POST /api/auth/send-otp - Send OTP to phone')
    print(f'   POST /api/auth/verify-otp - Verify OTP')
    print(f'   POST /api/auth/resend-otp - Resend OTP')
    print(f'\nPress Ctrl+C to stop the server\n')
    
    app.run(host='0.0.0.0', port=PORT, debug=True)
