import sqlite3
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"]
)


# =========================================================
# DATABASE
# =========================================================

BASE_DIR = Path(__file__).resolve().parents[2]

DATABASE_DIR = BASE_DIR / "database"

DATABASE_DIR.mkdir(
    parents=True,
    exist_ok=True
)

DATABASE = DATABASE_DIR / "musafircafe.db"


# =========================================================
# DATABASE CONNECTION
# =========================================================

def get_db():

    connection = sqlite3.connect(
        str(DATABASE),
        check_same_thread=False
    )

    connection.row_factory = sqlite3.Row

    return connection


# =========================================================
# CREATE MESSAGES TABLE
# =========================================================

def create_messages_table():

    db = get_db()
    cursor = db.cursor()

    try:

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS messages (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                name TEXT NOT NULL,

                email TEXT NOT NULL,

                subject TEXT DEFAULT '',

                message TEXT NOT NULL,

                status TEXT DEFAULT 'unread',

                created_at TEXT DEFAULT CURRENT_TIMESTAMP

            )
        """)

        db.commit()

    except sqlite3.Error as error:

        print(
            "MESSAGE TABLE ERROR:",
            error
        )

    finally:

        db.close()


# =========================================================
# CREATE TABLE
# =========================================================

create_messages_table()


# =========================================================
# ADMIN DASHBOARD
# =========================================================

@router.get("/dashboard")
def admin_dashboard():

    db = get_db()
    cursor = db.cursor()

    try:

        # =================================================
        # TOTAL USERS
        # =================================================

        cursor.execute("""
            SELECT COUNT(*)
            FROM users
        """)

        total_users = cursor.fetchone()[0]


        # =================================================
        # TOTAL ORDERS
        # =================================================

        cursor.execute("""
            SELECT COUNT(*)
            FROM orders
        """)

        total_orders = cursor.fetchone()[0]


        # =================================================
        # TOTAL BOOKINGS
        # =================================================

        cursor.execute("""
            SELECT COUNT(*)
            FROM bookings
        """)

        total_bookings = cursor.fetchone()[0]


        # =================================================
        # TOTAL REVENUE
        # =================================================

        cursor.execute("""
            SELECT COALESCE(SUM(total), 0)
            FROM orders
            WHERE LOWER(COALESCE(status, '')) != 'cancelled'
        """)

        total_revenue = cursor.fetchone()[0]


        # =================================================
        # ORDER STATUS COUNTS
        # =================================================

        cursor.execute("""
            SELECT
                LOWER(COALESCE(status, 'pending')) AS status,
                COUNT(*) AS count
            FROM orders
            GROUP BY LOWER(COALESCE(status, 'pending'))
        """)

        order_status_rows = cursor.fetchall()

        order_status = {}

        for row in order_status_rows:

            order_status[row["status"]] = row["count"]


        # =================================================
        # BOOKING STATUS COUNTS
        # =================================================

        cursor.execute("""
            SELECT
                LOWER(COALESCE(status, 'pending')) AS status,
                COUNT(*) AS count
            FROM bookings
            GROUP BY LOWER(COALESCE(status, 'pending'))
        """)

        booking_status_rows = cursor.fetchall()

        booking_status = {}

        for row in booking_status_rows:

            booking_status[row["status"]] = row["count"]


        # =================================================
        # USER STATUS COUNTS
        # =================================================

        try:

            cursor.execute("""
                SELECT
                    LOWER(COALESCE(status, 'active')) AS status,
                    COUNT(*) AS count
                FROM users
                GROUP BY LOWER(COALESCE(status, 'active'))
            """)

            user_status_rows = cursor.fetchall()

            user_status = {}

            for row in user_status_rows:

                user_status[row["status"]] = row["count"]

        except sqlite3.Error:

            # Agar users table mein status column nahi hai
            user_status = {
                "active": total_users
            }


        # =================================================
        # RECENT ORDERS
        # =================================================

        cursor.execute("""
            SELECT

                id,

                order_number,

                items,

                total,

                status,

                order_date,

                user_id

            FROM orders

            ORDER BY id DESC

            LIMIT 10
        """)

        recent_orders = []

        for row in cursor.fetchall():

            recent_orders.append(
                dict(row)
            )


        # =================================================
        # RECENT BOOKINGS
        # IMPORTANT:
        # Actual bookings table uses:
        # date + time + name + phone + email
        # =================================================

        cursor.execute("""
            SELECT

                id,

                booking_number,

                name,

                phone,

                email,

                date,

                time,

                guests,

                message,

                status,

                created_at

            FROM bookings

            ORDER BY id DESC

            LIMIT 10
        """)

        recent_bookings = []

        for row in cursor.fetchall():

            recent_bookings.append(
                dict(row)
            )


        # =================================================
        # RECENT USERS
        # =================================================

        try:

            cursor.execute("""
                SELECT
                    id,
                    name,
                    email,
                    phone,
                    status,
                    created_at
                FROM users
                ORDER BY id DESC
                LIMIT 10
            """)

            recent_users = [
                dict(row)
                for row in cursor.fetchall()
            ]

        except sqlite3.Error:

            cursor.execute("""
                SELECT
                    id,
                    name,
                    email,
                    phone
                FROM users
                ORDER BY id DESC
                LIMIT 10
            """)

            recent_users = [
                dict(row)
                for row in cursor.fetchall()
            ]


        # =================================================
        # RESPONSE
        # =================================================

        return {

            "success": True,

            "stats": {

                "total_users": total_users,

                "total_orders": total_orders,

                "total_bookings": total_bookings,

                "total_revenue": total_revenue,

                "order_status": order_status,

                "booking_status": booking_status,

                "user_status": user_status

            },

            "recent_orders": recent_orders,

            "recent_bookings": recent_bookings,

            "recent_users": recent_users

        }


    except sqlite3.Error as error:

        raise HTTPException(
            status_code=500,
            detail=f"Database error: {error}"
        )

    finally:

        db.close()


# =========================================================
# GET ALL USERS
# =========================================================

@router.get("/users")
def get_all_users():

    db = get_db()
    cursor = db.cursor()

    try:

        try:

            cursor.execute("""
                SELECT

                    id,

                    name,

                    email,

                    phone,

                    status,

                    created_at

                FROM users

                ORDER BY id DESC
            """)

        except sqlite3.Error:

            cursor.execute("""
                SELECT

                    id,

                    name,

                    email,

                    phone,

                    created_at

                FROM users

                ORDER BY id DESC
            """)


        users = []

        for row in cursor.fetchall():

            user = dict(row)

            if "status" not in user:

                user["status"] = "active"

            users.append(user)


        return {

            "success": True,

            "total_users": len(users),

            "users": users

        }


    except sqlite3.Error as error:

        raise HTTPException(
            status_code=500,
            detail=f"Database error: {error}"
        )

    finally:

        db.close()


# =========================================================
# CONTACT MESSAGE MODEL
# =========================================================

class ContactMessageRequest(BaseModel):

    name: str

    email: str

    subject: str = ""

    message: str


# =========================================================
# CREATE MESSAGE
# =========================================================

@router.post("/messages")
def create_message(
    data: ContactMessageRequest
):

    db = get_db()
    cursor = db.cursor()

    try:

        name = data.name.strip()

        email = data.email.strip().lower()

        subject = data.subject.strip()

        message = data.message.strip()


        # =================================================
        # VALIDATION
        # =================================================

        if not name:

            raise HTTPException(
                status_code=400,
                detail="Name is required"
            )


        if not email:

            raise HTTPException(
                status_code=400,
                detail="Email is required"
            )


        if not message:

            raise HTTPException(
                status_code=400,
                detail="Message is required"
            )


        # =================================================
        # INSERT
        # =================================================

        cursor.execute("""
            INSERT INTO messages
            (
                name,
                email,
                subject,
                message,
                status
            )

            VALUES (?, ?, ?, ?, ?)
        """, (
            name,
            email,
            subject,
            message,
            "unread"
        ))


        message_id = cursor.lastrowid

        db.commit()


        return {

            "success": True,

            "message": "Message sent successfully",

            "message_id": message_id

        }


    except HTTPException:

        db.rollback()

        raise


    except sqlite3.Error as error:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Database error: {error}"
        )


    finally:

        db.close()


# =========================================================
# GET ALL MESSAGES
# =========================================================

@router.get("/messages")
def get_all_messages():

    db = get_db()
    cursor = db.cursor()

    try:

        cursor.execute("""
            SELECT

                id,

                name,

                email,

                subject,

                message,

                status,

                created_at

            FROM messages

            ORDER BY id DESC
        """)


        messages = [

            dict(row)

            for row in cursor.fetchall()

        ]


        return {

            "success": True,

            "total_messages": len(messages),

            "messages": messages

        }


    except sqlite3.Error as error:

        raise HTTPException(
            status_code=500,
            detail=f"Database error: {error}"
        )


    finally:

        db.close()


# =========================================================
# GET ALL ORDERS
# =========================================================

@router.get("/orders")
def get_all_orders():

    db = get_db()
    cursor = db.cursor()

    try:

        cursor.execute("""
            SELECT

                id,

                order_number,

                items,

                total,

                status,

                order_date,

                user_id

            FROM orders

            ORDER BY id DESC
        """)


        orders = []

        for row in cursor.fetchall():

            order = dict(row)

            orders.append(order)


        return {

            "success": True,

            "total_orders": len(orders),

            "orders": orders

        }


    except sqlite3.Error as error:

        raise HTTPException(
            status_code=500,
            detail=f"Database error: {error}"
        )


    finally:

        db.close()