import sqlite3
from pathlib import Path
from datetime import datetime

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/bookings",
    tags=["Bookings"]
)


# =========================================================
# DATABASE PATH
# =========================================================

BASE_DIR = Path(__file__).resolve().parents[2]

DATABASE = (
    BASE_DIR
    / "database"
    / "musafircafe.db"
)


# =========================================================
# DATABASE CONNECTION
# =========================================================

def get_db():

    db = sqlite3.connect(
        str(DATABASE),
        check_same_thread=False
    )

    db.row_factory = sqlite3.Row

    return db


# =========================================================
# CREATE / MIGRATE BOOKINGS TABLE
# =========================================================

def ensure_bookings_table():

    db = get_db()
    cursor = db.cursor()

    try:

        # -------------------------------------------------
        # Check whether bookings table exists
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
            AND name = 'bookings'
            """
        )

        table_exists = cursor.fetchone()

        # -------------------------------------------------
        # If table does not exist, create it
        # -------------------------------------------------

        if not table_exists:

            cursor.execute(
                """
                CREATE TABLE bookings (

                    id INTEGER PRIMARY KEY AUTOINCREMENT,

                    user_id INTEGER NULL,

                    booking_number TEXT UNIQUE,

                    name TEXT NOT NULL,

                    phone TEXT NOT NULL,

                    email TEXT NOT NULL,

                    date TEXT NOT NULL,

                    time TEXT NOT NULL,

                    guests INTEGER NOT NULL,

                    message TEXT DEFAULT '',

                    status TEXT DEFAULT 'pending',

                    created_at TEXT NOT NULL

                )
                """
            )

            db.commit()

            print(
                "BOOKINGS TABLE CREATED"
            )

            return

        # -------------------------------------------------
        # Existing table
        # -------------------------------------------------

        cursor.execute(
            "PRAGMA table_info(bookings)"
        )

        columns_info = cursor.fetchall()

        columns = [
            row["name"]
            for row in columns_info
        ]

        print(
            "EXISTING BOOKING COLUMNS:",
            columns
        )

        # =================================================
        # IMPORTANT MIGRATION
        #
        # If user_id exists as NOT NULL, rebuild table
        # so guest bookings can also be created.
        # =================================================

        user_id_info = None

        for row in columns_info:

            if row["name"] == "user_id":

                user_id_info = row

                break

        user_id_is_not_null = False

        if user_id_info:

            user_id_is_not_null = (
                int(user_id_info["notnull"]) == 1
            )

        # -------------------------------------------------
        # Migrate user_id from NOT NULL to NULL
        # -------------------------------------------------

        if user_id_info and user_id_is_not_null:

            print(
                "Migrating bookings.user_id to nullable..."
            )

            cursor.execute(
                """
                PRAGMA foreign_keys = OFF
                """
            )

            # Temporary table
            cursor.execute(
                """
                CREATE TABLE bookings_new (

                    id INTEGER PRIMARY KEY AUTOINCREMENT,

                    user_id INTEGER NULL,

                    booking_number TEXT UNIQUE,

                    name TEXT NOT NULL,

                    phone TEXT NOT NULL,

                    email TEXT NOT NULL,

                    date TEXT NOT NULL,

                    time TEXT NOT NULL,

                    guests INTEGER NOT NULL,

                    message TEXT DEFAULT '',

                    status TEXT DEFAULT 'pending',

                    created_at TEXT NOT NULL

                )
                """
            )

            # -------------------------------------------------
            # Copy old data
            # -------------------------------------------------

            old_columns = set(columns)

            if "booking_number" in old_columns:

                cursor.execute(
                    """
                    INSERT INTO bookings_new
                    (
                        id,
                        user_id,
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
                    )
                    SELECT
                        id,
                        user_id,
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
                    """
                )

            else:

                cursor.execute(
                    """
                    INSERT INTO bookings_new
                    (
                        id,
                        user_id,
                        name,
                        phone,
                        email,
                        date,
                        time,
                        guests,
                        message,
                        status,
                        created_at
                    )
                    SELECT
                        id,
                        user_id,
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
                    """
                )

            # -------------------------------------------------
            # Remove old table
            # -------------------------------------------------

            cursor.execute(
                """
                DROP TABLE bookings
                """
            )

            # -------------------------------------------------
            # Rename new table
            # -------------------------------------------------

            cursor.execute(
                """
                ALTER TABLE bookings_new
                RENAME TO bookings
                """
            )

            cursor.execute(
                """
                PRAGMA foreign_keys = ON
                """
            )

            db.commit()

            print(
                "BOOKINGS USER_ID MIGRATION COMPLETED"
            )

        # =================================================
        # CHECK COLUMNS AGAIN
        # =================================================

        cursor.execute(
            "PRAGMA table_info(bookings)"
        )

        columns = [
            row["name"]
            for row in cursor.fetchall()
        ]

        # =================================================
        # ADD MISSING BOOKING NUMBER
        # =================================================

        if "booking_number" not in columns:

            cursor.execute(
                """
                ALTER TABLE bookings
                ADD COLUMN booking_number TEXT
                """
            )

            print(
                "booking_number COLUMN ADDED"
            )

        # =================================================
        # ADD MISSING USER ID
        # =================================================

        if "user_id" not in columns:

            cursor.execute(
                """
                ALTER TABLE bookings
                ADD COLUMN user_id INTEGER NULL
                """
            )

            print(
                "user_id COLUMN ADDED"
            )

        # =================================================
        # ADD MISSING MESSAGE
        # =================================================

        if "message" not in columns:

            cursor.execute(
                """
                ALTER TABLE bookings
                ADD COLUMN message TEXT DEFAULT ''
                """
            )

            print(
                "message COLUMN ADDED"
            )

        # =================================================
        # ADD MISSING STATUS
        # =================================================

        if "status" not in columns:

            cursor.execute(
                """
                ALTER TABLE bookings
                ADD COLUMN status TEXT DEFAULT 'pending'
                """
            )

            print(
                "status COLUMN ADDED"
            )

        # =================================================
        # ADD MISSING CREATED_AT
        # =================================================

        if "created_at" not in columns:

            cursor.execute(
                """
                ALTER TABLE bookings
                ADD COLUMN created_at TEXT
                """
            )

            print(
                "created_at COLUMN ADDED"
            )

        # =================================================
        # GENERATE BOOKING NUMBERS FOR OLD RECORDS
        # =================================================

        cursor.execute(
            """
            SELECT id
            FROM bookings
            WHERE booking_number IS NULL
            OR booking_number = ''
            ORDER BY id ASC
            """
        )

        old_bookings = cursor.fetchall()

        for row in old_bookings:

            booking_number = (
                f"BK{int(row['id']):03d}"
            )

            cursor.execute(
                """
                UPDATE bookings
                SET booking_number = ?
                WHERE id = ?
                """,
                (
                    booking_number,
                    row["id"]
                )
            )

        # =================================================
        # ADD CREATED TIME FOR OLD RECORDS
        # =================================================

        current_time = datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        )

        cursor.execute(
            """
            UPDATE bookings
            SET created_at = ?
            WHERE created_at IS NULL
            OR created_at = ''
            """,
            (current_time,)
        )

        db.commit()

        print(
            "BOOKINGS TABLE CHECK COMPLETED"
        )

    except sqlite3.Error as error:

        db.rollback()

        print(
            "BOOKINGS TABLE ERROR:",
            error
        )

    finally:

        db.close()


# =========================================================
# RUN TABLE CHECK
# =========================================================

ensure_bookings_table()


# =========================================================
# REQUEST MODEL
# =========================================================

class CreateBookingRequest(BaseModel):

    name: str

    phone: str

    email: str

    date: str

    time: str

    guests: int

    message: str = ""


# =========================================================
# CREATE BOOKING
# =========================================================

@router.post("/")
def create_booking(
    data: CreateBookingRequest
):

    db = get_db()
    cursor = db.cursor()

    try:

        # =================================================
        # NAME
        # =================================================

        name = data.name.strip()

        if not name:

            raise HTTPException(
                status_code=400,
                detail="Customer name is required"
            )

        # =================================================
        # PHONE
        # =================================================

        phone = data.phone.strip()

        clean_phone = "".join(
            character
            for character in phone
            if character.isdigit()
        )

        if len(clean_phone) != 10:

            raise HTTPException(
                status_code=400,
                detail="Valid 10 digit mobile number is required"
            )

        # =================================================
        # EMAIL
        # =================================================

        email = data.email.strip()

        if not email:

            raise HTTPException(
                status_code=400,
                detail="Email is required"
            )

        # =================================================
        # DATE
        # =================================================

        booking_date = data.date.strip()

        if not booking_date:

            raise HTTPException(
                status_code=400,
                detail="Booking date is required"
            )

        # =================================================
        # TIME
        # =================================================

        booking_time = data.time.strip()

        if not booking_time:

            raise HTTPException(
                status_code=400,
                detail="Booking time is required"
            )

        # =================================================
        # GUESTS
        # =================================================

        guests = int(data.guests)

        if guests <= 0:

            raise HTTPException(
                status_code=400,
                detail="Number of guests must be greater than 0"
            )

        if guests > 20:

            raise HTTPException(
                status_code=400,
                detail="Maximum 20 guests allowed"
            )

        # =================================================
        # MESSAGE
        # =================================================

        message = data.message.strip()

        # =================================================
        # GENERATE BOOKING NUMBER
        # =================================================

        cursor.execute(
            """
            SELECT id
            FROM bookings
            ORDER BY id DESC
            LIMIT 1
            """
        )

        last_booking = cursor.fetchone()

        if last_booking:

            next_number = (
                int(last_booking["id"]) + 1
            )

        else:

            next_number = 1

        booking_number = (
            f"BK{next_number:03d}"
        )

        # =================================================
        # CREATED DATE / TIME
        # =================================================

        created_at = datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        )

        # =================================================
        # INSERT BOOKING
        #
        # IMPORTANT:
        # user_id intentionally NULL.
        #
        # Your current Booking.jsx does not send user_id.
        # =================================================

        cursor.execute(
            """
            INSERT INTO bookings
            (
                user_id,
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
            )
            VALUES
            (
                NULL,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?
            )
            """,
            (
                booking_number,
                name,
                clean_phone,
                email,
                booking_date,
                booking_time,
                guests,
                message,
                "pending",
                created_at
            )
        )

        booking_id = cursor.lastrowid

        # =================================================
        # SAVE
        # =================================================

        db.commit()

        # =================================================
        # RESPONSE
        # =================================================

        return {

            "success": True,

            "message": "Table booked successfully",

            "booking": {

                "id": booking_id,

                "booking_id": booking_id,

                "booking_number": booking_number,

                "name": name,

                "phone": clean_phone,

                "email": email,

                "date": booking_date,

                "time": booking_time,

                "guests": guests,

                "message": message,

                "status": "pending",

                "created_at": created_at

            }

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
# GET ALL BOOKINGS
# ADMIN
# =========================================================

@router.get("/")
def get_all_bookings():

    db = get_db()
    cursor = db.cursor()

    try:

        cursor.execute(
            """
            SELECT
                id,
                user_id,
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
            """
        )

        rows = cursor.fetchall()

        bookings = []

        for row in rows:

            booking = dict(row)

            bookings.append(
                booking
            )

        return {

            "success": True,

            "total_bookings": len(
                bookings
            ),

            "bookings": bookings

        }

    except sqlite3.Error as error:

        raise HTTPException(
            status_code=500,
            detail=f"Database error: {error}"
        )

    finally:

        db.close()


# =========================================================
# GET SINGLE BOOKING
# =========================================================

@router.get("/{booking_id}")
def get_booking(
    booking_id: int
):

    db = get_db()
    cursor = db.cursor()

    try:

        cursor.execute(
            """
            SELECT
                id,
                user_id,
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
            WHERE id = ?
            """,
            (booking_id,)
        )

        row = cursor.fetchone()

        if not row:

            raise HTTPException(
                status_code=404,
                detail="Booking not found"
            )

        return {

            "success": True,

            "booking": dict(row)

        }

    except HTTPException:

        raise

    except sqlite3.Error as error:

        raise HTTPException(
            status_code=500,
            detail=f"Database error: {error}"
        )

    finally:

        db.close()


# =========================================================
# UPDATE BOOKING STATUS
# =========================================================

@router.put("/{booking_id}/status")
def update_booking_status(
    booking_id: int,
    status: str
):

    allowed_statuses = [
        "pending",
        "confirmed",
        "cancelled"
    ]

    status = status.lower().strip()

    if status not in allowed_statuses:

        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid status. "
                "Use pending, confirmed or cancelled."
            )
        )

    db = get_db()
    cursor = db.cursor()

    try:

        # =================================================
        # CHECK BOOKING
        # =================================================

        cursor.execute(
            """
            SELECT id
            FROM bookings
            WHERE id = ?
            """,
            (booking_id,)
        )

        booking = cursor.fetchone()

        if not booking:

            raise HTTPException(
                status_code=404,
                detail="Booking not found"
            )

        # =================================================
        # UPDATE
        # =================================================

        cursor.execute(
            """
            UPDATE bookings
            SET status = ?
            WHERE id = ?
            """,
            (
                status,
                booking_id
            )
        )

        db.commit()

        return {

            "success": True,

            "message": "Booking status updated successfully",

            "booking_id": booking_id,

            "status": status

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
# DELETE BOOKING
# =========================================================

@router.delete("/{booking_id}")
def delete_booking(
    booking_id: int
):

    db = get_db()
    cursor = db.cursor()

    try:

        # =================================================
        # CHECK BOOKING
        # =================================================

        cursor.execute(
            """
            SELECT id
            FROM bookings
            WHERE id = ?
            """,
            (booking_id,)
        )

        booking = cursor.fetchone()

        if not booking:

            raise HTTPException(
                status_code=404,
                detail="Booking not found"
            )

        # =================================================
        # DELETE
        # =================================================

        cursor.execute(
            """
            DELETE FROM bookings
            WHERE id = ?
            """,
            (booking_id,)
        )

        db.commit()

        return {

            "success": True,

            "message": "Booking deleted successfully",

            "booking_id": booking_id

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