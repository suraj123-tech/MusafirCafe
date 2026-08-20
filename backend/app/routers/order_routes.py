import sqlite3
import json
import uuid

from pathlib import Path
from datetime import datetime

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/orders",
    tags=["Orders"]
)


# =========================================================
# DATABASE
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
# CREATE / UPDATE ORDERS TABLE COLUMNS
# =========================================================

def ensure_order_columns():

    db = get_db()
    cursor = db.cursor()

    try:

        # -------------------------------------------------
        # CHECK ORDERS TABLE
        # -------------------------------------------------

        cursor.execute(
            """
            PRAGMA table_info(orders)
            """
        )

        columns = [
            row["name"]
            for row in cursor.fetchall()
        ]


        # -------------------------------------------------
        # CUSTOMER NAME
        # -------------------------------------------------

        if "customer_name" not in columns:

            cursor.execute(
                """
                ALTER TABLE orders
                ADD COLUMN customer_name TEXT DEFAULT ''
                """
            )


        # -------------------------------------------------
        # CUSTOMER PHONE
        # -------------------------------------------------

        if "customer_phone" not in columns:

            cursor.execute(
                """
                ALTER TABLE orders
                ADD COLUMN customer_phone TEXT DEFAULT ''
                """
            )


        # -------------------------------------------------
        # DELIVERY ADDRESS
        # -------------------------------------------------

        if "delivery_address" not in columns:

            cursor.execute(
                """
                ALTER TABLE orders
                ADD COLUMN delivery_address TEXT DEFAULT ''
                """
            )


        # -------------------------------------------------
        # PAYMENT METHOD
        # -------------------------------------------------

        if "payment_method" not in columns:

            cursor.execute(
                """
                ALTER TABLE orders
                ADD COLUMN payment_method TEXT DEFAULT ''
                """
            )


        db.commit()

        print("ORDER TABLE CHECK COMPLETED")


    except sqlite3.Error as error:

        print(
            "ORDER TABLE ERROR:",
            error
        )


    finally:

        db.close()


# =========================================================
# RUN TABLE CHECK WHEN BACKEND STARTS
# =========================================================

ensure_order_columns()


# =========================================================
# REQUEST MODELS
# =========================================================

class OrderItem(BaseModel):

    name: str

    quantity: int = 1

    price: float


class CreateOrderRequest(BaseModel):

    user_id: int

    customer_name: str = ""

    customer_phone: str = ""

    delivery_address: str = ""

    payment_method: str = ""

    items: list[OrderItem]

    total: float


# =========================================================
# CREATE ORDER
# =========================================================

@router.post("/")
def create_order(data: CreateOrderRequest):

    db = get_db()

    cursor = db.cursor()

    try:

        # -------------------------------------------------
        # CHECK USER
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT
                id,
                name,
                email,
                phone
            FROM users
            WHERE id = ?
            """,
            (data.user_id,)
        )

        user = cursor.fetchone()


        if not user:

            raise HTTPException(
                status_code=404,
                detail="User not found"
            )


        # -------------------------------------------------
        # CHECK ITEMS
        # -------------------------------------------------

        if not data.items:

            raise HTTPException(
                status_code=400,
                detail="Order must contain at least one item"
            )


        # -------------------------------------------------
        # CUSTOMER NAME
        # -------------------------------------------------

        customer_name = (
            data.customer_name.strip()
            if data.customer_name
            else (user["name"] or "")
        )


        # -------------------------------------------------
        # CUSTOMER PHONE
        # -------------------------------------------------

        customer_phone = (
            data.customer_phone.strip()
            if data.customer_phone
            else (user["phone"] or "")
        )


        # -------------------------------------------------
        # DELIVERY ADDRESS
        # -------------------------------------------------

        delivery_address = (
            data.delivery_address.strip()
            if data.delivery_address
            else ""
        )


        # -------------------------------------------------
        # PAYMENT METHOD
        # -------------------------------------------------

        payment_method = (
            data.payment_method.strip()
            if data.payment_method
            else ""
        )


        # -------------------------------------------------
        # VALIDATE CUSTOMER NAME
        # -------------------------------------------------

        if not customer_name:

            raise HTTPException(
                status_code=400,
                detail="Customer name is required"
            )


        # -------------------------------------------------
        # VALIDATE PHONE
        # -------------------------------------------------

        if not customer_phone:

            raise HTTPException(
                status_code=400,
                detail="Customer phone is required"
            )


        # -------------------------------------------------
        # VALIDATE ADDRESS
        # -------------------------------------------------

        if not delivery_address:

            raise HTTPException(
                status_code=400,
                detail="Delivery address is required"
            )


        # -------------------------------------------------
        # GENERATE ORDER NUMBER
        # -------------------------------------------------

        order_number = (
            "ORD-"
            + datetime.now().strftime(
                "%Y%m%d%H%M%S"
            )
            + "-"
            + str(uuid.uuid4())[:4].upper()
        )


        # -------------------------------------------------
        # CURRENT DATE AND TIME
        # -------------------------------------------------

        order_date = datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        )


        # -------------------------------------------------
        # CONVERT ITEMS TO JSON
        # -------------------------------------------------

        items_json = json.dumps(
            [
                item.model_dump()
                for item in data.items
            ],
            ensure_ascii=False
        )


        # -------------------------------------------------
        # SAVE ORDER
        # -------------------------------------------------

        cursor.execute(
            """
            INSERT INTO orders
            (
                user_id,
                customer_name,
                customer_phone,
                delivery_address,
                payment_method,
                order_number,
                items,
                total,
                status,
                order_date
            )

            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                data.user_id,
                customer_name,
                customer_phone,
                delivery_address,
                payment_method,
                order_number,
                items_json,
                data.total,
                "pending",
                order_date
            )
        )


        order_id = cursor.lastrowid


        # -------------------------------------------------
        # COMMIT
        # -------------------------------------------------

        db.commit()


        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        return {

            "success": True,

            "message": "Order placed successfully",

            "order": {

                "id": order_id,

                "order_number": order_number,

                "user_id": data.user_id,

                "customer_name": customer_name,

                "customer_email": user["email"],

                "customer_phone": customer_phone,

                "delivery_address": delivery_address,

                "payment_method": payment_method,

                "items": [
                    item.model_dump()
                    for item in data.items
                ],

                "total": data.total,

                "status": "pending",

                "order_date": order_date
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
# GET USER ORDERS
# =========================================================

@router.get("/user/{user_id}")
def get_user_orders(user_id: int):

    db = get_db()

    cursor = db.cursor()

    try:

        cursor.execute(
            """
            SELECT

                orders.id,

                orders.order_number,

                orders.user_id,

                orders.items,

                orders.total,

                orders.status,

                orders.order_date,

                orders.customer_name,

                orders.customer_phone,

                orders.delivery_address,

                orders.payment_method,

                users.name AS user_name,

                users.email AS customer_email,

                users.phone AS user_phone

            FROM orders

            LEFT JOIN users
                ON orders.user_id = users.id

            WHERE orders.user_id = ?

            ORDER BY orders.id DESC
            """,
            (user_id,)
        )


        orders = []


        for row in cursor.fetchall():

            order = dict(row)


            # ---------------------------------------------
            # ITEMS JSON
            # ---------------------------------------------

            try:

                order["items"] = json.loads(
                    order["items"]
                )

            except Exception:

                order["items"] = []


            # ---------------------------------------------
            # CUSTOMER NAME FALLBACK
            # ---------------------------------------------

            if not order.get("customer_name"):

                order["customer_name"] = (
                    order.get("user_name")
                    or ""
                )


            # ---------------------------------------------
            # CUSTOMER PHONE FALLBACK
            # ---------------------------------------------

            if not order.get("customer_phone"):

                order["customer_phone"] = (
                    order.get("user_phone")
                    or "Not available"
                )


            # ---------------------------------------------
            # ADDRESS FALLBACK
            # ---------------------------------------------

            if not order.get("delivery_address"):

                order["delivery_address"] = (
                    "Not available"
                )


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


# =========================================================
# GET ALL ORDERS
# =========================================================

@router.get("/")
def get_all_orders():

    db = get_db()

    cursor = db.cursor()

    try:

        # -------------------------------------------------
        # GET ORDERS + USER INFORMATION
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT

                orders.id,

                orders.order_number,

                orders.user_id,

                orders.items,

                orders.total,

                orders.status,

                orders.order_date,

                orders.customer_name,

                orders.customer_phone,

                orders.delivery_address,

                orders.payment_method,

                users.name AS user_name,

                users.email AS customer_email,

                users.phone AS user_phone

            FROM orders

            LEFT JOIN users
                ON orders.user_id = users.id

            ORDER BY orders.id DESC
            """
        )


        orders = []


        for row in cursor.fetchall():

            order = dict(row)


            # ---------------------------------------------
            # ITEMS JSON
            # ---------------------------------------------

            try:

                order["items"] = json.loads(
                    order["items"]
                )

            except Exception:

                order["items"] = []


            # ---------------------------------------------
            # CUSTOMER NAME
            # ---------------------------------------------

            if not order.get("customer_name"):

                order["customer_name"] = (
                    order.get("user_name")
                    or "Unknown User"
                )


            # ---------------------------------------------
            # CUSTOMER PHONE
            # ---------------------------------------------

            if not order.get("customer_phone"):

                order["customer_phone"] = (
                    order.get("user_phone")
                    or "Not available"
                )


            # ---------------------------------------------
            # ADDRESS
            # ---------------------------------------------

            if not order.get("delivery_address"):

                order["delivery_address"] = (
                    "Not available"
                )


            # ---------------------------------------------
            # EMAIL
            # ---------------------------------------------

            if not order.get("customer_email"):

                order["customer_email"] = (
                    "Not available"
                )


            # ---------------------------------------------
            # ITEM SUMMARY
            # ---------------------------------------------

            if order["items"]:

                order["item"] = ", ".join(
                    str(
                        item.get(
                            "name",
                            ""
                        )
                    )
                    for item in order["items"]
                )


                # -----------------------------------------
                # TOTAL QUANTITY
                # -----------------------------------------

                total_quantity = 0


                for item in order["items"]:

                    try:

                        total_quantity += int(
                            item.get(
                                "quantity",
                                1
                            )
                        )

                    except (ValueError, TypeError):

                        total_quantity += 1


                order["quantity"] = total_quantity


            else:

                order["item"] = ""

                order["quantity"] = 0


            # ---------------------------------------------
            # ADD ORDER TIME
            # ---------------------------------------------

            order["time"] = (
                order.get("order_date")
                or "Not available"
            )


            orders.append(order)


        # -------------------------------------------------
        # FINAL RESPONSE
        # -------------------------------------------------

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


# =========================================================
# UPDATE ORDER STATUS
# =========================================================

@router.put("/{order_id}/status")
def update_order_status(
    order_id: int,
    status: str
):

    # -----------------------------------------------------
    # ALLOWED STATUS
    # -----------------------------------------------------

    allowed_statuses = [

        "pending",

        "preparing",

        "delivered",

        "cancelled"

    ]


    # -----------------------------------------------------
    # CLEAN STATUS
    # -----------------------------------------------------

    status = status.lower().strip()


    # -----------------------------------------------------
    # VALIDATE STATUS
    # -----------------------------------------------------

    if status not in allowed_statuses:

        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid order status. "
                "Allowed: pending, preparing, "
                "delivered, cancelled"
            )
        )


    db = get_db()

    cursor = db.cursor()


    try:

        # -------------------------------------------------
        # CHECK ORDER
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT id
            FROM orders
            WHERE id = ?
            """,
            (order_id,)
        )


        order = cursor.fetchone()


        if not order:

            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )


        # -------------------------------------------------
        # UPDATE STATUS
        # -------------------------------------------------

        cursor.execute(
            """
            UPDATE orders

            SET status = ?

            WHERE id = ?
            """,
            (
                status,
                order_id
            )
        )


        # -------------------------------------------------
        # COMMIT
        # -------------------------------------------------

        db.commit()


        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        return {

            "success": True,

            "message": "Order status updated",

            "order_id": order_id,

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