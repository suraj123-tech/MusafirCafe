from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
import sqlite3
import hashlib


router = APIRouter(
    prefix="/api/users",
    tags=["Users"]
)


DATABASE = "database/musafircafe.db"


# =========================================================
# DATABASE
# =========================================================

def get_db():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    return db


# =========================================================
# PASSWORD HASH
# =========================================================

def hash_password(password: str):
    return hashlib.sha256(
        password.encode("utf-8")
    ).hexdigest()


# =========================================================
# SIGNUP MODEL
# =========================================================

class SignupRequest(BaseModel):

    name: str
    email: EmailStr
    phone: str = ""
    password: str


# =========================================================
# LOGIN MODEL
# =========================================================

class LoginRequest(BaseModel):

    email: EmailStr
    password: str


# =========================================================
# SIGNUP
# =========================================================

@router.post("/signup")
def signup(data: SignupRequest):

    db = get_db()
    cursor = db.cursor()

    # Check existing email
    cursor.execute(
        """
        SELECT id
        FROM users
        WHERE email = ?
        """,
        (data.email,)
    )

    existing_user = cursor.fetchone()

    if existing_user:

        db.close()

        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Hash password
    password_hash = hash_password(
        data.password
    )

    # Create user
    cursor.execute(
        """
        INSERT INTO users
        (
            name,
            email,
            phone,
            password,
            status
        )
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            data.name,
            data.email,
            data.phone,
            password_hash,
            "active"
        )
    )

    user_id = cursor.lastrowid

    db.commit()
    db.close()

    return {
        "success": True,
        "message": "Account created successfully",

        "user": {
            "id": user_id,
            "name": data.name,
            "email": data.email,
            "phone": data.phone,
            "status": "active"
        }
    }


# =========================================================
# LOGIN
# =========================================================

@router.post("/login")
def login(data: LoginRequest):

    db = get_db()
    cursor = db.cursor()

    password_hash = hash_password(
        data.password
    )

    cursor.execute(
        """
        SELECT
            id,
            name,
            email,
            phone,
            status
        FROM users
        WHERE email = ?
        AND password = ?
        """,
        (
            data.email,
            password_hash
        )
    )

    user = cursor.fetchone()

    db.close()

    if not user:

        raise HTTPException(
            status_code=401,
            detail="Email or password incorrect"
        )

    if user["status"] != "active":

        raise HTTPException(
            status_code=403,
            detail="User account is inactive"
        )

    return {
        "success": True,
        "message": "Login successful",

        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "phone": user["phone"],
            "status": user["status"]
        }
    }


# =========================================================
# GET USER
# =========================================================

@router.get("/{user_id}")
def get_user(user_id: int):

    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        """
        SELECT
            id,
            name,
            email,
            phone,
            status,
            created_at
        FROM users
        WHERE id = ?
        """,
        (user_id,)
    )

    user = cursor.fetchone()

    db.close()

    if not user:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "success": True,
        "user": dict(user)
    }


# =========================================================
# USER DASHBOARD
# =========================================================

@router.get("/{user_id}/dashboard")
def user_dashboard(user_id: int):

    db = get_db()
    cursor = db.cursor()

    # -----------------------------------------------------
    # USER
    # -----------------------------------------------------

    cursor.execute(
        """
        SELECT
            id,
            name,
            email,
            phone,
            status,
            created_at
        FROM users
        WHERE id = ?
        """,
        (user_id,)
    )

    user = cursor.fetchone()

    if not user:

        db.close()

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # -----------------------------------------------------
    # PRESENT ORDERS
    # -----------------------------------------------------

    cursor.execute(
        """
        SELECT
            id,
            order_number,
            items,
            total,
            status,
            order_date
        FROM orders
        WHERE user_id = ?
        AND LOWER(status) IN
        (
            'pending',
            'confirmed',
            'preparing',
            'ready',
            'out for delivery'
        )
        ORDER BY id DESC
        """,
        (user_id,)
    )

    present_orders = [
        dict(row)
        for row in cursor.fetchall()
    ]

    # -----------------------------------------------------
    # PREVIOUS ORDERS
    # -----------------------------------------------------

    cursor.execute(
        """
        SELECT
            id,
            order_number,
            items,
            total,
            status,
            order_date
        FROM orders
        WHERE user_id = ?
        AND LOWER(status) IN
        (
            'completed',
            'delivered',
            'cancelled'
        )
        ORDER BY id DESC
        """,
        (user_id,)
    )

    previous_orders = [
        dict(row)
        for row in cursor.fetchall()
    ]

    # -----------------------------------------------------
    # CURRENT BOOKINGS
    # -----------------------------------------------------

    cursor.execute(
        """
        SELECT
            id,
            booking_date,
            booking_time,
            guests,
            table_number,
            status,
            created_at
        FROM bookings
        WHERE user_id = ?
        AND LOWER(status) IN
        (
            'pending',
            'confirmed'
        )
        ORDER BY id DESC
        """,
        (user_id,)
    )

    current_bookings = [
        dict(row)
        for row in cursor.fetchall()
    ]

    # -----------------------------------------------------
    # PREVIOUS BOOKINGS
    # -----------------------------------------------------

    cursor.execute(
        """
        SELECT
            id,
            booking_date,
            booking_time,
            guests,
            table_number,
            status,
            created_at
        FROM bookings
        WHERE user_id = ?
        AND LOWER(status) IN
        (
            'completed',
            'cancelled'
        )
        ORDER BY id DESC
        """,
        (user_id,)
    )

    previous_bookings = [
        dict(row)
        for row in cursor.fetchall()
    ]

    # -----------------------------------------------------
    # STATISTICS
    # -----------------------------------------------------

    cursor.execute(
        """
        SELECT COUNT(*)
        FROM orders
        WHERE user_id = ?
        """,
        (user_id,)
    )

    total_orders = cursor.fetchone()[0]

    cursor.execute(
        """
        SELECT COALESCE(SUM(total), 0)
        FROM orders
        WHERE user_id = ?
        AND LOWER(status) != 'cancelled'
        """,
        (user_id,)
    )

    total_spending = cursor.fetchone()[0]

    cursor.execute(
        """
        SELECT COUNT(*)
        FROM bookings
        WHERE user_id = ?
        """,
        (user_id,)
    )

    total_bookings = cursor.fetchone()[0]

    db.close()

    return {

        "success": True,

        "user": dict(user),

        "stats": {
            "total_orders": total_orders,
            "total_spending": total_spending,
            "total_bookings": total_bookings
        },

        "present_orders": present_orders,

        "previous_orders": previous_orders,

        "current_bookings": current_bookings,

        "previous_bookings": previous_bookings
    }