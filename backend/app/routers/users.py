import sqlite3
import hashlib
import secrets
import uuid

from pathlib import Path
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/users",
    tags=["Users"]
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
# PASSWORD HASH
# =========================================================

def hash_password(password: str):

    return hashlib.sha256(
        password.encode("utf-8")
    ).hexdigest()


# =========================================================
# SECURITY ANSWER HASH
# =========================================================

def hash_security_answer(answer: str):

    return hashlib.sha256(
        answer.strip().lower().encode("utf-8")
    ).hexdigest()


# =========================================================
# TIME
# =========================================================

def utc_now():

    return datetime.now(timezone.utc)


# =========================================================
# CHECK COLUMN
# =========================================================

def get_columns(cursor, table_name):

    cursor.execute(
        f"PRAGMA table_info({table_name})"
    )

    return [
        row["name"]
        for row in cursor.fetchall()
    ]


# =========================================================
# ADD COLUMN IF MISSING
# =========================================================

def add_column_if_missing(
    cursor,
    table_name,
    column_name,
    column_definition
):

    columns = get_columns(
        cursor,
        table_name
    )

    if column_name not in columns:

        cursor.execute(
            f"""
            ALTER TABLE {table_name}
            ADD COLUMN {column_name}
            {column_definition}
            """
        )

        print(
            f"[DATABASE] Added column "
            f"{table_name}.{column_name}"
        )


# =========================================================
# CREATE / MIGRATE TABLES
# =========================================================

def create_tables():

    db = get_db()

    cursor = db.cursor()

    try:

        # =====================================================
        # USERS
        # =====================================================

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS users (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                name TEXT NOT NULL,

                email TEXT UNIQUE NOT NULL,

                phone TEXT,

                password TEXT NOT NULL,

                security_question TEXT,

                security_answer TEXT,

                status TEXT DEFAULT 'active',

                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        # -----------------------------------------------------
        # USERS MIGRATION
        # -----------------------------------------------------

        add_column_if_missing(
            cursor,
            "users",
            "phone",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "users",
            "security_question",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "users",
            "security_answer",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "users",
            "status",
            "TEXT DEFAULT 'active'"
        )

        add_column_if_missing(
            cursor,
            "users",
            "created_at",
            "TEXT DEFAULT CURRENT_TIMESTAMP"
        )


        # =====================================================
        # ORDERS
        # =====================================================

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS orders (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                user_id INTEGER NOT NULL,

                order_number TEXT,

                items TEXT,

                total REAL DEFAULT 0,

                status TEXT DEFAULT 'pending',

                order_date TEXT DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY(user_id)
                REFERENCES users(id)
            )
            """
        )

        # -----------------------------------------------------
        # ORDERS MIGRATION
        # -----------------------------------------------------

        add_column_if_missing(
            cursor,
            "orders",
            "user_id",
            "INTEGER"
        )

        add_column_if_missing(
            cursor,
            "orders",
            "order_number",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "orders",
            "items",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "orders",
            "total",
            "REAL DEFAULT 0"
        )

        add_column_if_missing(
            cursor,
            "orders",
            "status",
            "TEXT DEFAULT 'pending'"
        )

        add_column_if_missing(
            cursor,
            "orders",
            "order_date",
            "TEXT DEFAULT CURRENT_TIMESTAMP"
        )


        # =====================================================
        # BOOKINGS
        # =====================================================

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS bookings (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                user_id INTEGER NOT NULL,

                booking_date TEXT,

                booking_time TEXT,

                guests INTEGER DEFAULT 1,

                table_number TEXT,

                status TEXT DEFAULT 'pending',

                created_at TEXT DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY(user_id)
                REFERENCES users(id)
            )
            """
        )

        # -----------------------------------------------------
        # IMPORTANT BOOKINGS MIGRATION
        # -----------------------------------------------------

        add_column_if_missing(
            cursor,
            "bookings",
            "user_id",
            "INTEGER"
        )

        add_column_if_missing(
            cursor,
            "bookings",
            "booking_date",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "bookings",
            "booking_time",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "bookings",
            "guests",
            "INTEGER DEFAULT 1"
        )

        add_column_if_missing(
            cursor,
            "bookings",
            "table_number",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "bookings",
            "status",
            "TEXT DEFAULT 'pending'"
        )

        add_column_if_missing(
            cursor,
            "bookings",
            "created_at",
            "TEXT DEFAULT CURRENT_TIMESTAMP"
        )


        # =====================================================
        # PASSWORD RESETS
        # =====================================================

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS password_resets (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                email TEXT,

                captcha_id TEXT,

                captcha_answer TEXT,

                security_verified INTEGER DEFAULT 0,

                expires_at TEXT,

                attempts INTEGER DEFAULT 0,

                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        # -----------------------------------------------------
        # PASSWORD RESET MIGRATION
        # -----------------------------------------------------

        add_column_if_missing(
            cursor,
            "password_resets",
            "email",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "password_resets",
            "captcha_id",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "password_resets",
            "captcha_answer",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "password_resets",
            "security_verified",
            "INTEGER DEFAULT 0"
        )

        add_column_if_missing(
            cursor,
            "password_resets",
            "expires_at",
            "TEXT"
        )

        add_column_if_missing(
            cursor,
            "password_resets",
            "attempts",
            "INTEGER DEFAULT 0"
        )

        add_column_if_missing(
            cursor,
            "password_resets",
            "created_at",
            "TEXT DEFAULT CURRENT_TIMESTAMP"
        )


        # =====================================================
        # COMMIT
        # =====================================================

        db.commit()

        print(
            "[DATABASE] Tables created/migrated successfully"
        )

        print(
            f"[DATABASE] Database: {DATABASE}"
        )

    except Exception as error:

        db.rollback()

        print(
            "[DATABASE] MIGRATION ERROR:",
            error
        )

        raise

    finally:

        db.close()


# =========================================================
# CREATE DATABASE TABLES
# =========================================================

create_tables()


# =========================================================
# REQUEST MODELS
# =========================================================

class SignupRequest(BaseModel):

    name: str

    email: EmailStr

    phone: str = ""

    password: str

    security_question: str = ""

    security_answer: str = ""


# =========================================================

class LoginRequest(BaseModel):

    email: EmailStr

    password: str


# =========================================================

class CaptchaRequest(BaseModel):

    captcha_id: str

    captcha_answer: str


# =========================================================

class ForgotPasswordRequest(BaseModel):

    email: EmailStr

    captcha_id: str

    captcha_answer: str


# =========================================================

class SecurityAnswerRequest(BaseModel):

    email: EmailStr

    security_answer: str


# =========================================================

class ResetPasswordRequest(BaseModel):

    email: EmailStr

    security_answer: str

    new_password: str

    confirm_password: str


# =========================================================
# SIGNUP
# =========================================================

@router.post("/signup")
def signup(data: SignupRequest):

    db = get_db()

    cursor = db.cursor()

    try:

        email = str(
            data.email
        ).strip().lower()

        # -------------------------------------------------
        # CHECK EXISTING USER
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT id
            FROM users
            WHERE email = ?
            """,
            (email,)
        )

        existing_user = cursor.fetchone()

        if existing_user:

            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )

        # -------------------------------------------------
        # PASSWORD
        # -------------------------------------------------

        if len(data.password) < 6:

            raise HTTPException(
                status_code=400,
                detail="Password must be at least 6 characters"
            )

        # -------------------------------------------------
        # SECURITY
        # -------------------------------------------------

        security_question = (
            data.security_question.strip()
        )

        security_answer = (
            data.security_answer.strip()
        )

        if not security_question:

            raise HTTPException(
                status_code=400,
                detail="Please select a security question"
            )

        if not security_answer:

            raise HTTPException(
                status_code=400,
                detail="Please enter security answer"
            )

        # -------------------------------------------------
        # HASH
        # -------------------------------------------------

        password_hash = hash_password(
            data.password
        )

        security_answer_hash = hash_security_answer(
            security_answer
        )

        # -------------------------------------------------
        # CREATE USER
        # -------------------------------------------------

        cursor.execute(
            """
            INSERT INTO users
            (
                name,
                email,
                phone,
                password,
                security_question,
                security_answer,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                data.name.strip(),
                email,
                data.phone.strip(),
                password_hash,
                security_question,
                security_answer_hash,
                "active"
            )
        )

        user_id = cursor.lastrowid

        db.commit()

        return {

            "success": True,

            "message": "Account created successfully",

            "user": {

                "id": user_id,

                "name": data.name.strip(),

                "email": email,

                "phone": data.phone.strip(),

                "status": "active"
            }
        }

    except HTTPException:

        db.rollback()

        raise

    except Exception as error:

        db.rollback()

        print(
            "SIGNUP ERROR:",
            error
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to create account"
        )

    finally:

        db.close()


# =========================================================
# LOGIN
# =========================================================

@router.post("/login")
def login(data: LoginRequest):

    db = get_db()

    cursor = db.cursor()

    try:

        email = str(
            data.email
        ).strip().lower()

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
                status,
                created_at
            FROM users
            WHERE email = ?
            AND password = ?
            """,
            (
                email,
                password_hash
            )
        )

        user = cursor.fetchone()

        if not user:

            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        if user["status"] != "active":

            raise HTTPException(
                status_code=403,
                detail="Your account is inactive"
            )

        return {

            "success": True,

            "message": "Login successful",

            "user": dict(user)
        }

    finally:

        db.close()


# =========================================================
# CAPTCHA
# =========================================================

@router.get("/captcha")
def generate_captcha():

    number1 = secrets.randbelow(20) + 1

    number2 = secrets.randbelow(20) + 1

    captcha_id = str(
        uuid.uuid4()
    )

    answer = str(
        number1 + number2
    )

    expires_at = (
        utc_now()
        + timedelta(minutes=5)
    ).isoformat()

    db = get_db()

    cursor = db.cursor()

    try:

        cursor.execute(
            """
            INSERT INTO password_resets
            (
                email,
                captcha_id,
                captcha_answer,
                security_verified,
                expires_at,
                attempts
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                "",
                captcha_id,
                answer,
                0,
                expires_at,
                0
            )
        )

        db.commit()

        return {

            "success": True,

            "captcha_id": captcha_id,

            "question":
                f"{number1} + {number2} = ?",

            "expires_in": 300
        }

    finally:

        db.close()


# =========================================================
# VERIFY CAPTCHA
# =========================================================

@router.post("/verify-captcha")
def verify_captcha(data: CaptchaRequest):

    db = get_db()

    cursor = db.cursor()

    try:

        cursor.execute(
            """
            SELECT
                id,
                captcha_answer,
                expires_at
            FROM password_resets
            WHERE captcha_id = ?
            ORDER BY id DESC
            LIMIT 1
            """,
            (
                data.captcha_id,
            )
        )

        record = cursor.fetchone()

        if not record:

            raise HTTPException(
                status_code=400,
                detail="Invalid CAPTCHA"
            )

        try:

            expires_at = datetime.fromisoformat(
                record["expires_at"]
            )

        except Exception:

            raise HTTPException(
                status_code=400,
                detail="Invalid CAPTCHA expiry"
            )

        if utc_now() > expires_at:

            raise HTTPException(
                status_code=400,
                detail="CAPTCHA expired"
            )

        if (
            str(data.captcha_answer).strip()
            !=
            str(record["captcha_answer"]).strip()
        ):

            raise HTTPException(
                status_code=400,
                detail="Wrong CAPTCHA answer"
            )

        return {

            "success": True,

            "message": "CAPTCHA verified"
        }

    finally:

        db.close()


# =========================================================
# FORGOT PASSWORD
# =========================================================

@router.post("/forgot-password")
def forgot_password(
    data: ForgotPasswordRequest
):

    email = str(
        data.email
    ).strip().lower()

    db = get_db()

    cursor = db.cursor()

    try:

        # -------------------------------------------------
        # USER
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT
                id,
                security_question,
                security_answer
            FROM users
            WHERE email = ?
            """,
            (email,)
        )

        user = cursor.fetchone()

        if not user:

            raise HTTPException(
                status_code=404,
                detail="No account found with this email"
            )

        if not user["security_question"]:

            raise HTTPException(
                status_code=400,
                detail="Security question is not set"
            )

        if not user["security_answer"]:

            raise HTTPException(
                status_code=400,
                detail="Security answer is not set"
            )

        # -------------------------------------------------
        # CAPTCHA
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT
                id,
                captcha_answer,
                expires_at
            FROM password_resets
            WHERE captcha_id = ?
            ORDER BY id DESC
            LIMIT 1
            """,
            (
                data.captcha_id,
            )
        )

        captcha = cursor.fetchone()

        if not captcha:

            raise HTTPException(
                status_code=400,
                detail="Invalid CAPTCHA"
            )

        try:

            captcha_expiry = datetime.fromisoformat(
                captcha["expires_at"]
            )

        except Exception:

            raise HTTPException(
                status_code=400,
                detail="Invalid CAPTCHA"
            )

        if utc_now() > captcha_expiry:

            raise HTTPException(
                status_code=400,
                detail="CAPTCHA expired"
            )

        if (
            str(data.captcha_answer).strip()
            !=
            str(captcha["captcha_answer"]).strip()
        ):

            raise HTTPException(
                status_code=400,
                detail="Wrong CAPTCHA answer"
            )

        # -------------------------------------------------
        # RESET SESSION
        # -------------------------------------------------

        reset_expiry = (
            utc_now()
            + timedelta(minutes=10)
        ).isoformat()

        cursor.execute(
            """
            DELETE FROM password_resets
            WHERE email = ?
            """,
            (email,)
        )

        cursor.execute(
            """
            INSERT INTO password_resets
            (
                email,
                security_verified,
                expires_at,
                attempts
            )
            VALUES (?, ?, ?, ?)
            """,
            (
                email,
                0,
                reset_expiry,
                0
            )
        )

        db.commit()

        return {

            "success": True,

            "message":
                "CAPTCHA verified. Answer the security question.",

            "email": email,

            "security_question":
                user["security_question"],

            "expires_in": 600
        }

    except HTTPException:

        db.rollback()

        raise

    except Exception as error:

        db.rollback()

        print(
            "FORGOT PASSWORD ERROR:",
            error
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to process password reset"
        )

    finally:

        db.close()


# =========================================================
# VERIFY SECURITY ANSWER
# =========================================================

@router.post("/verify-security-answer")
def verify_security_answer(
    data: SecurityAnswerRequest
):

    email = str(
        data.email
    ).strip().lower()

    answer = data.security_answer.strip()

    if not answer:

        raise HTTPException(
            status_code=400,
            detail="Please enter security answer"
        )

    db = get_db()

    cursor = db.cursor()

    try:

        # -------------------------------------------------
        # USER
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT
                id,
                security_answer
            FROM users
            WHERE email = ?
            """,
            (email,)
        )

        user = cursor.fetchone()

        if not user:

            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        # -------------------------------------------------
        # RESET SESSION
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT
                id,
                security_verified,
                expires_at,
                attempts
            FROM password_resets
            WHERE email = ?
            ORDER BY id DESC
            LIMIT 1
            """,
            (email,)
        )

        reset_record = cursor.fetchone()

        if not reset_record:

            raise HTTPException(
                status_code=400,
                detail="Password reset session not found. Start again."
            )

        if reset_record["attempts"] >= 5:

            raise HTTPException(
                status_code=429,
                detail="Too many attempts. Please start again."
            )

        try:

            expires_at = datetime.fromisoformat(
                reset_record["expires_at"]
            )

        except Exception:

            raise HTTPException(
                status_code=400,
                detail="Invalid reset expiry"
            )

        if utc_now() > expires_at:

            raise HTTPException(
                status_code=400,
                detail="Password reset session expired. Please start again."
            )

        # -------------------------------------------------
        # ANSWER
        # -------------------------------------------------

        answer_hash = hash_security_answer(
            answer
        )

        if answer_hash != user["security_answer"]:

            cursor.execute(
                """
                UPDATE password_resets
                SET attempts = attempts + 1
                WHERE id = ?
                """,
                (
                    reset_record["id"],
                )
            )

            db.commit()

            raise HTTPException(
                status_code=400,
                detail="Wrong security answer"
            )

        # -------------------------------------------------
        # VERIFIED
        # -------------------------------------------------

        cursor.execute(
            """
            UPDATE password_resets
            SET security_verified = 1
            WHERE id = ?
            """,
            (
                reset_record["id"],
            )
        )

        db.commit()

        return {

            "success": True,

            "message":
                "Security answer verified successfully",

            "email": email
        }

    except HTTPException:

        db.rollback()

        raise

    finally:

        db.close()


# =========================================================
# RESET PASSWORD
# =========================================================

@router.post("/reset-password")
def reset_password(
    data: ResetPasswordRequest
):

    email = str(
        data.email
    ).strip().lower()

    if len(data.new_password) < 6:

        raise HTTPException(
            status_code=400,
            detail="Password must be at least 6 characters"
        )

    if data.new_password != data.confirm_password:

        raise HTTPException(
            status_code=400,
            detail="Passwords do not match"
        )

    if not data.security_answer.strip():

        raise HTTPException(
            status_code=400,
            detail="Security answer is required"
        )

    db = get_db()

    cursor = db.cursor()

    try:

        # -------------------------------------------------
        # USER
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT
                id,
                security_answer
            FROM users
            WHERE email = ?
            """,
            (email,)
        )

        user = cursor.fetchone()

        if not user:

            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        # -------------------------------------------------
        # RESET RECORD
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT
                id,
                security_verified,
                expires_at
            FROM password_resets
            WHERE email = ?
            ORDER BY id DESC
            LIMIT 1
            """,
            (email,)
        )

        reset_record = cursor.fetchone()

        if not reset_record:

            raise HTTPException(
                status_code=400,
                detail="Password reset request not found"
            )

        if reset_record["security_verified"] != 1:

            raise HTTPException(
                status_code=400,
                detail="Please verify security answer first"
            )

        try:

            expires_at = datetime.fromisoformat(
                reset_record["expires_at"]
            )

        except Exception:

            raise HTTPException(
                status_code=400,
                detail="Invalid reset expiry"
            )

        if utc_now() > expires_at:

            raise HTTPException(
                status_code=400,
                detail="Password reset session expired"
            )

        # -------------------------------------------------
        # VERIFY ANSWER
        # -------------------------------------------------

        answer_hash = hash_security_answer(
            data.security_answer
        )

        if answer_hash != user["security_answer"]:

            raise HTTPException(
                status_code=400,
                detail="Wrong security answer"
            )

        # -------------------------------------------------
        # UPDATE PASSWORD
        # -------------------------------------------------

        new_password_hash = hash_password(
            data.new_password
        )

        cursor.execute(
            """
            UPDATE users
            SET password = ?
            WHERE email = ?
            """,
            (
                new_password_hash,
                email
            )
        )

        # -------------------------------------------------
        # DELETE SESSION
        # -------------------------------------------------

        cursor.execute(
            """
            DELETE FROM password_resets
            WHERE id = ?
            """,
            (
                reset_record["id"],
            )
        )

        db.commit()

        return {

            "success": True,

            "message":
                "Password reset successfully. You can login now."
        }

    except HTTPException:

        db.rollback()

        raise

    finally:

        db.close()


# =========================================================
# GET USER PROFILE
# =========================================================

@router.get("/{user_id}")
def get_user(user_id: int):

    db = get_db()

    cursor = db.cursor()

    try:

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
            (
                user_id,
            )
        )

        user = cursor.fetchone()

        if not user:

            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        return {

            "success": True,

            "user": dict(user)
        }

    finally:

        db.close()


# =========================================================
# USER DASHBOARD
# =========================================================

@router.get("/{user_id}/dashboard")
def user_dashboard(user_id: int):

    db = get_db()

    cursor = db.cursor()

    try:

        # =================================================
        # USER
        # =================================================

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
            (
                user_id,
            )
        )

        user = cursor.fetchone()

        if not user:

            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        # =================================================
        # PRESENT ORDERS
        # =================================================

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
            AND LOWER(COALESCE(status, 'pending')) IN (
                'pending',
                'confirmed',
                'preparing',
                'ready',
                'out for delivery'
            )
            ORDER BY id DESC
            """,
            (
                user_id,
            )
        )

        present_orders = [
            dict(row)
            for row in cursor.fetchall()
        ]

        # =================================================
        # PREVIOUS ORDERS
        # =================================================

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
            AND LOWER(COALESCE(status, '')) IN (
                'completed',
                'delivered',
                'cancelled',
                'canceled'
            )
            ORDER BY id DESC
            """,
            (
                user_id,
            )
        )

        previous_orders = [
            dict(row)
            for row in cursor.fetchall()
        ]

        # =================================================
        # CURRENT BOOKINGS
        # =================================================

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
            AND LOWER(COALESCE(status, 'pending')) IN (
                'pending',
                'confirmed'
            )
            ORDER BY id DESC
            """,
            (
                user_id,
            )
        )

        current_bookings = [
            dict(row)
            for row in cursor.fetchall()
        ]

        # =================================================
        # PREVIOUS BOOKINGS
        # =================================================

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
            AND LOWER(COALESCE(status, '')) IN (
                'completed',
                'cancelled',
                'canceled'
            )
            ORDER BY id DESC
            """,
            (
                user_id,
            )
        )

        previous_bookings = [
            dict(row)
            for row in cursor.fetchall()
        ]

        # =================================================
        # TOTAL ORDERS
        # =================================================

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM orders
            WHERE user_id = ?
            """,
            (
                user_id,
            )
        )

        total_orders = cursor.fetchone()[0] or 0

        # =================================================
        # TOTAL SPENDING
        # =================================================

        cursor.execute(
            """
            SELECT COALESCE(
                SUM(COALESCE(total, 0)),
                0
            )
            FROM orders
            WHERE user_id = ?
            AND LOWER(COALESCE(status, '')) NOT IN (
                'cancelled',
                'canceled'
            )
            """,
            (
                user_id,
            )
        )

        total_spending = cursor.fetchone()[0] or 0

        # =================================================
        # TOTAL BOOKINGS
        # =================================================

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM bookings
            WHERE user_id = ?
            """,
            (
                user_id,
            )
        )

        total_bookings = cursor.fetchone()[0] or 0

        # =================================================
        # RESPONSE
        # =================================================

        return {

            "success": True,

            "user": dict(user),

            "stats": {

                "total_orders":
                    int(total_orders),

                "total_spending":
                    float(total_spending),

                "total_bookings":
                    int(total_bookings)
            },

            "present_orders":
                present_orders,

            "previous_orders":
                previous_orders,

            "current_bookings":
                current_bookings,

            "previous_bookings":
                previous_bookings
        }

    except HTTPException:

        raise

    except Exception as error:

        print(
            "USER DASHBOARD ERROR:",
            error
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to load user dashboard"
        )

    finally:

        db.close()


# =========================================================
# USER ORDERS
# =========================================================

@router.get("/{user_id}/orders")
def user_orders(user_id: int):

    db = get_db()

    cursor = db.cursor()

    try:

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
            ORDER BY id DESC
            """,
            (
                user_id,
            )
        )

        orders = [
            dict(row)
            for row in cursor.fetchall()
        ]

        return {

            "success": True,

            "orders": orders
        }

    finally:

        db.close()


# =========================================================
# USER BOOKINGS
# =========================================================

@router.get("/{user_id}/bookings")
def user_bookings(user_id: int):

    db = get_db()

    cursor = db.cursor()

    try:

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
            ORDER BY id DESC
            """,
            (
                user_id,
            )
        )

        bookings = [
            dict(row)
            for row in cursor.fetchall()
        ]

        return {

            "success": True,

            "bookings": bookings
        }

    finally:

        db.close()