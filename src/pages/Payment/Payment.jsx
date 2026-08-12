import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Payment.css";

function Payment() {
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================================================
  // LOAD PENDING ORDER
  // =========================================================

  useEffect(() => {
    const savedOrder = localStorage.getItem("pendingOrder");

    if (!savedOrder) {
      alert("No pending order found.");
      navigate("/menu");
      return;
    }

    try {
      const parsedOrder = JSON.parse(savedOrder);

      console.log("PENDING ORDER:", parsedOrder);

      setOrder(parsedOrder);
    } catch (error) {
      console.error("Pending order error:", error);

      localStorage.removeItem("pendingOrder");

      alert("Invalid order data.");

      navigate("/menu");
    }
  }, [navigate]);

  // =========================================================
  // PLACE ORDER
  // =========================================================

  const handlePlaceOrder = async () => {
    // -------------------------------------------------------
    // PAYMENT METHOD CHECK
    // -------------------------------------------------------

    if (!paymentMethod) {
      alert("Please select a payment method.");
      return;
    }

    // -------------------------------------------------------
    // ORDER CHECK
    // -------------------------------------------------------

    if (!order) {
      alert("Order information not found.");
      return;
    }

    // =======================================================
    // GET USER ID SAFELY
    // =======================================================

    let userId =
      order?.userId ||
      order?.user_id ||
      order?.userId;

    console.log("USER ID FROM ORDER:", userId);

    // -------------------------------------------------------
    // IF ORDER DOES NOT HAVE USER ID
    // GET IT FROM LOCAL STORAGE
    // -------------------------------------------------------

    if (!userId) {
      try {
        const savedUser = localStorage.getItem("user");

        console.log("SAVED USER:", savedUser);

        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);

          console.log(
            "PARSED USER:",
            parsedUser
          );

          userId =
            parsedUser?.id ||
            parsedUser?.user_id ||
            parsedUser?.userId;
        }
      } catch (error) {
        console.error(
          "USER DATA ERROR:",
          error
        );
      }
    }

    // -------------------------------------------------------
    // USER ID NOT FOUND
    // -------------------------------------------------------

    if (!userId) {
      alert(
        "User information not found. Please login again."
      );

      navigate("/login");
      return;
    }

    // -------------------------------------------------------
    // CONVERT USER ID TO NUMBER
    // -------------------------------------------------------

    userId = Number(userId);

    if (!userId || Number.isNaN(userId)) {
      alert(
        "Invalid user ID. Please login again."
      );

      localStorage.removeItem("user");

      navigate("/login");
      return;
    }

    console.log(
      "FINAL USER ID:",
      userId
    );

    // =======================================================
    // ITEMS CHECK
    // =======================================================

    if (
      !order.items ||
      !Array.isArray(order.items) ||
      order.items.length === 0
    ) {
      alert(
        "Your order has no items."
      );

      navigate("/menu");
      return;
    }

    // =======================================================
    // CUSTOMER DETAILS
    // =======================================================

    const customerName =
      order?.customer?.name ||
      order?.customer_name ||
      order?.name ||
      "";

    const customerPhone =
      order?.customer?.phone ||
      order?.customer_phone ||
      order?.phone ||
      "";

    const deliveryAddress =
      order?.customer?.address ||
      order?.delivery_address ||
      order?.address ||
      "";

    console.log(
      "CUSTOMER NAME:",
      customerName
    );

    console.log(
      "CUSTOMER PHONE:",
      customerPhone
    );

    console.log(
      "DELIVERY ADDRESS:",
      deliveryAddress
    );

    // =======================================================
    // VALIDATE CUSTOMER NAME
    // =======================================================

    if (!customerName.trim()) {
      alert(
        "Customer name is missing. Please go back and enter your name."
      );

      navigate("/order");
      return;
    }

    // =======================================================
    // VALIDATE PHONE
    // =======================================================

    const cleanPhone = String(
      customerPhone
    ).replace(/\D/g, "");

    if (cleanPhone.length !== 10) {
      alert(
        "Valid 10 digit mobile number is required. Please go back and enter it."
      );

      navigate("/order");
      return;
    }

    // =======================================================
    // VALIDATE ADDRESS
    // =======================================================

    if (!deliveryAddress.trim()) {
      alert(
        "Delivery address is missing. Please go back and enter your address."
      );

      navigate("/order");
      return;
    }

    // =======================================================
    // START LOADING
    // =======================================================

    setLoading(true);

    try {
      // =====================================================
      // PREPARE ITEMS
      // =====================================================

      const backendItems = order.items.map(
        (item) => ({
          name: String(
            item.name || ""
          ),

          quantity: Number(
            item.quantity || 1
          ),

          price: Number(
            item.price || 0
          ),
        })
      );

      // =====================================================
      // CALCULATE TOTAL
      // =====================================================

      const finalTotal = Number(
        order.totalAmount ||
          order.total ||
          0
      );

      // =====================================================
      // PREPARE BACKEND ORDER DATA
      // =====================================================

      const backendOrderData = {
        user_id: userId,

        customer_name:
          customerName.trim(),

        customer_phone:
          cleanPhone,

        delivery_address:
          deliveryAddress.trim(),

        payment_method:
          paymentMethod,

        items: backendItems,

        total: finalTotal,
      };

      // =====================================================
      // DEBUG
      // =====================================================

      console.log(
        "================================"
      );

      console.log(
        "ORDER DATA SENT TO BACKEND:"
      );

      console.log(
        JSON.stringify(
          backendOrderData,
          null,
          2
        )
      );

      console.log(
        "================================"
      );

      // =====================================================
      // SEND ORDER TO FASTAPI
      // =====================================================

      const response = await fetch(
        "http://127.0.0.1:8000/api/orders/",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(
            backendOrderData
          ),
        }
      );

      // =====================================================
      // READ RESPONSE
      // =====================================================

      const data =
        await response.json();

      console.log(
        "HTTP STATUS:",
        response.status
      );

      console.log(
        "ORDER API RESPONSE:",
        data
      );

      // =====================================================
      // BACKEND ERROR
      // =====================================================

      if (!response.ok) {
        let errorMessage =
          "Order placement failed.";

        // FastAPI normally sends:
        // { detail: "message" }
        //
        // Validation error:
        // { detail: [...] }

        if (
          typeof data?.detail ===
          "string"
        ) {
          errorMessage =
            data.detail;
        } else if (
          Array.isArray(
            data?.detail
          )
        ) {
          errorMessage =
            data.detail
              .map((error) => {
                if (
                  typeof error ===
                  "string"
                ) {
                  return error;
                }

                const location =
                  Array.isArray(
                    error?.loc
                  )
                    ? error.loc.join(
                        " → "
                      )
                    : "";

                return (
                  (location
                    ? location +
                      ": "
                    : "") +
                  (
                    error?.msg ||
                    "Invalid data"
                  )
                );
              })
              .join("\n");
        } else if (
          data?.detail &&
          typeof data.detail ===
            "object"
        ) {
          errorMessage =
            JSON.stringify(
              data.detail
            );
        } else if (
          data?.message
        ) {
          errorMessage =
            data.message;
        }

        throw new Error(
          errorMessage
        );
      }

      // =====================================================
      // SUCCESS CHECK
      // =====================================================

      if (!data?.success) {
        throw new Error(
          data?.message ||
            "Order placement failed."
        );
      }

      // =====================================================
      // FINAL ORDER
      // =====================================================

      const finalOrder = {
        ...order,

        // ---------------------------------------------------
        // USER
        // ---------------------------------------------------

        userId: userId,

        user_id: userId,

        // ---------------------------------------------------
        // CUSTOMER
        // ---------------------------------------------------

        customer: {
          name:
            customerName.trim(),

          phone:
            cleanPhone,

          address:
            deliveryAddress.trim(),
        },

        customer_name:
          customerName.trim(),

        customer_phone:
          cleanPhone,

        delivery_address:
          deliveryAddress.trim(),

        // ---------------------------------------------------
        // PAYMENT
        // ---------------------------------------------------

        paymentMethod:
          paymentMethod,

        payment_method:
          paymentMethod,

        // ---------------------------------------------------
        // STATUS
        // ---------------------------------------------------

        status:
          data?.order?.status ||
          "pending",

        // ---------------------------------------------------
        // ORDER ID
        // ---------------------------------------------------

        orderId:
          data?.order?.order_number ||
          data?.order?.id ||
          "ORD-" + Date.now(),

        backendOrderId:
          data?.order?.id || null,

        orderNumber:
          data?.order?.order_number ||
          null,

        // ---------------------------------------------------
        // DATE
        // ---------------------------------------------------

        placedAt:
          new Date().toISOString(),

        orderDate:
          data?.order?.order_date ||
          new Date().toISOString(),
      };

      console.log(
        "FINAL ORDER:",
        finalOrder
      );

      // =====================================================
      // SAVE LATEST ORDER
      // =====================================================

      localStorage.setItem(
        "latestOrder",
        JSON.stringify(
          finalOrder
        )
      );

      // =====================================================
      // SAVE LOCAL ORDER HISTORY
      // =====================================================

      let oldOrders = [];

      try {
        oldOrders = JSON.parse(
          localStorage.getItem(
            "orders"
          ) || "[]"
        );

        if (
          !Array.isArray(
            oldOrders
          )
        ) {
          oldOrders = [];
        }
      } catch {
        oldOrders = [];
      }

      localStorage.setItem(
        "orders",
        JSON.stringify([
          finalOrder,
          ...oldOrders,
        ])
      );

      // =====================================================
      // CLEAR CART
      // =====================================================

      localStorage.removeItem(
        "cart"
      );

      // =====================================================
      // CLEAR PENDING ORDER
      // =====================================================

      localStorage.removeItem(
        "pendingOrder"
      );

      // =====================================================
      // SUCCESS
      // =====================================================

      alert(
        `🎉 Order placed successfully!\n\nOrder ID: ${
          data?.order?.order_number ||
          "Created"
        }`
      );

      // =====================================================
      // USER DASHBOARD
      // =====================================================

      navigate(
        "/user/dashboard"
      );

    } catch (error) {
      console.error(
        "PLACE ORDER ERROR:",
        error
      );

      // ---------------------------------------------------
      // IMPORTANT:
      // Prevent [object Object]
      // ---------------------------------------------------

      let message =
        "Order place nahi ho saka.";

      if (
        error instanceof Error
      ) {
        message =
          error.message;
      } else if (
        typeof error ===
        "string"
      ) {
        message = error;
      } else {
        try {
          message =
            JSON.stringify(
              error
            );
        } catch {
          message =
            "Unknown error occurred.";
        }
      }

      alert(
        "❌ Order place nahi ho saka.\n\n" +
          message
      );

    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (!order) {
    return (
      <div className="payment-card">
        <div className="payment-icon">
          💳
        </div>

        <h2>
          Loading Payment...
        </h2>

        <p>
          Please wait...
        </p>
      </div>
    );
  }

  // =========================================================
  // PAYMENT PAGE
  // =========================================================

  return (
    <div className="payment-card">

      {/* =================================================
          BACK BUTTON
      ================================================= */}

      <button
        type="button"
        className="payment-back"
        onClick={() =>
          navigate("/order")
        }
        disabled={loading}
      >
        ← Back to Order
      </button>

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="payment-header">

        <div className="payment-icon">
          💳
        </div>

        <h1>
          Payment
        </h1>

        <p>
          Complete your payment to place the order
        </p>

      </div>

      {/* =================================================
          CUSTOMER DETAILS
      ================================================= */}

      <div className="payment-summary">

        <h2>
          👤 Customer Details
        </h2>

        <div className="payment-item">

          <span>
            Name
          </span>

          <strong>
            {order?.customer?.name ||
              order?.customer_name ||
              order?.name ||
              "Not available"}
          </strong>

        </div>

        <div className="payment-item">

          <span>
            Mobile
          </span>

          <strong>
            {order?.customer?.phone ||
              order?.customer_phone ||
              order?.phone ||
              "Not available"}
          </strong>

        </div>

        <div className="payment-item">

          <span>
            Address
          </span>

          <strong>
            {order?.customer?.address ||
              order?.delivery_address ||
              order?.address ||
              "Not available"}
          </strong>

        </div>

      </div>

      {/* =================================================
          ORDER SUMMARY
      ================================================= */}

      <div className="payment-summary">

        <h2>
          🧾 Order Summary
        </h2>

        {order.items.map(
          (item, index) => (
            <div
              className="payment-item"
              key={
                item.id ||
                `${item.name}-${index}`
              }
            >

              <span>
                {item.name} ×{" "}
                {Number(
                  item.quantity || 1
                )}
              </span>

              <strong>
                ₹
                {Number(
                  item.price || 0
                ) *
                  Number(
                    item.quantity || 1
                  )}
              </strong>

            </div>
          )
        )}

        <div className="payment-line"></div>

        {/* SUBTOTAL */}

        <div className="payment-item">

          <span>
            Subtotal
          </span>

          <strong>
            ₹
            {Number(
              order.subtotal || 0
            )}
          </strong>

        </div>

        {/* DELIVERY */}

        <div className="payment-item">

          <span>
            Delivery
          </span>

          <strong>
            ₹
            {Number(
              order.deliveryCharge || 0
            )}
          </strong>

        </div>

        {/* GST */}

        <div className="payment-item">

          <span>
            GST
          </span>

          <strong>
            ₹
            {Number(
              order.gst || 0
            )}
          </strong>

        </div>

        <div className="payment-line"></div>

        {/* TOTAL */}

        <div className="payment-total">

          <span>
            Total
          </span>

          <strong>
            ₹
            {Number(
              order.totalAmount || 0
            )}
          </strong>

        </div>

      </div>

      {/* =================================================
          PAYMENT METHODS
      ================================================= */}

      <div className="payment-methods">

        <h2>
          💳 Payment Method
        </h2>

        {/* CASH */}

        <label
          className={`payment-option ${
            paymentMethod ===
            "Cash on Delivery"
              ? "selected"
              : ""
          }`}
        >

          <input
            type="radio"
            name="payment"
            value="Cash on Delivery"
            checked={
              paymentMethod ===
              "Cash on Delivery"
            }
            onChange={(e) =>
              setPaymentMethod(
                e.target.value
              )
            }
            disabled={loading}
          />

          <span>
            💵
          </span>

          <div>

            <strong>
              Cash on Delivery
            </strong>

            <small>
              Pay when your food arrives
            </small>

          </div>

        </label>

        {/* UPI */}

        <label
          className={`payment-option ${
            paymentMethod === "UPI"
              ? "selected"
              : ""
          }`}
        >

          <input
            type="radio"
            name="payment"
            value="UPI"
            checked={
              paymentMethod === "UPI"
            }
            onChange={(e) =>
              setPaymentMethod(
                e.target.value
              )
            }
            disabled={loading}
          />

          <span>
            📱
          </span>

          <div>

            <strong>
              UPI
            </strong>

            <small>
              Google Pay / PhonePe / Paytm
            </small>

          </div>

        </label>

        {/* CARD */}

        <label
          className={`payment-option ${
            paymentMethod ===
            "Credit / Debit Card"
              ? "selected"
              : ""
          }`}
        >

          <input
            type="radio"
            name="payment"
            value="Credit / Debit Card"
            checked={
              paymentMethod ===
              "Credit / Debit Card"
            }
            onChange={(e) =>
              setPaymentMethod(
                e.target.value
              )
            }
            disabled={loading}
          />

          <span>
            💳
          </span>

          <div>

            <strong>
              Credit / Debit Card
            </strong>

            <small>
              Visa / Mastercard / RuPay
            </small>

          </div>

        </label>

      </div>

      {/* =================================================
          PLACE ORDER
      ================================================= */}

      <button
        type="button"
        className="place-order-btn"
        onClick={
          handlePlaceOrder
        }
        disabled={loading}
      >

        {loading
          ? "⏳ Placing Order..."
          : `Place Order • ₹${Number(
              order.totalAmount || 0
            )}`}

      </button>

    </div>
  );
}

export default Payment;