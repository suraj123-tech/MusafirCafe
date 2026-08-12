import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Order.css";

function Order() {
  const navigate = useNavigate();

  // =========================================================
  // STATE
  // =========================================================

  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // =========================================================
  // CONSTANTS
  // =========================================================

  const DELIVERY_CHARGE = 40;
  const GST_RATE = 0.05;

  // =========================================================
  // LOAD USER + CART
  // =========================================================

  useEffect(() => {
    // -------------------------------------------------------
    // LOAD USER
    // -------------------------------------------------------

    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      console.log("USER FROM LOCAL STORAGE:", parsedUser);

      // -----------------------------------------------------
      // SUPPORT DIFFERENT USER ID FORMATS
      // -----------------------------------------------------

      const userId =
        parsedUser?.id ||
        parsedUser?.user_id ||
        parsedUser?.userId;

      if (!userId) {
        console.error("USER ID NOT FOUND:", parsedUser);

        alert(
          "User information incomplete. Please login again."
        );

        localStorage.removeItem("user");

        navigate("/login");

        return;
      }

      // -----------------------------------------------------
      // NORMALIZED USER
      // -----------------------------------------------------

      const normalizedUser = {
        ...parsedUser,

        id: Number(userId),

        name: parsedUser.name || "",

        email: parsedUser.email || "",

        phone:
          parsedUser.phone ||
          parsedUser.mobile ||
          parsedUser.mobile_number ||
          "",
      };

      console.log(
        "NORMALIZED USER:",
        normalizedUser
      );

      setUser(normalizedUser);

      setName(normalizedUser.name || "");

      setPhone(normalizedUser.phone || "");
    } catch (error) {
      console.error(
        "USER PARSE ERROR:",
        error
      );

      localStorage.removeItem("user");

      alert(
        "Login session expired. Please login again."
      );

      navigate("/login");

      return;
    }

    // -------------------------------------------------------
    // LOAD CART
    // -------------------------------------------------------

    const savedCart =
      localStorage.getItem("cart");

    if (!savedCart) {
      setCart([]);
      return;
    }

    try {
      const parsedCart =
        JSON.parse(savedCart);

      if (Array.isArray(parsedCart)) {
        setCart(parsedCart);
      } else {
        setCart([]);
      }
    } catch (error) {
      console.error(
        "CART ERROR:",
        error
      );

      setCart([]);
    }
  }, [navigate]);

  // =========================================================
  // UPDATE CART STORAGE
  // =========================================================

  const updateCart = (newCart) => {
    setCart(newCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(newCart)
    );
  };

  // =========================================================
  // INCREASE QUANTITY
  // =========================================================

  const increaseQuantity = (id) => {
    const newCart = cart.map((item) => {
      if (item.id === id) {
        return {
          ...item,

          quantity:
            Number(item.quantity || 1) + 1,
        };
      }

      return item;
    });

    updateCart(newCart);
  };

  // =========================================================
  // DECREASE QUANTITY
  // =========================================================

  const decreaseQuantity = (id) => {
    const newCart = cart
      .map((item) => {
        if (item.id === id) {
          return {
            ...item,

            quantity:
              Number(item.quantity || 1) - 1,
          };
        }

        return item;
      })
      .filter(
        (item) =>
          Number(item.quantity) > 0
      );

    updateCart(newCart);
  };

  // =========================================================
  // REMOVE ITEM
  // =========================================================

  const removeItem = (id) => {
    const newCart = cart.filter(
      (item) => item.id !== id
    );

    updateCart(newCart);
  };

  // =========================================================
  // CALCULATIONS
  // =========================================================

  const subtotal = cart.reduce(
    (total, item) => {
      return (
        total +
        Number(item.price || 0) *
          Number(item.quantity || 1)
      );
    },
    0
  );

  const gst = Math.round(
    subtotal * GST_RATE
  );

  const deliveryCharge =
    cart.length > 0
      ? DELIVERY_CHARGE
      : 0;

  const totalAmount =
    subtotal +
    gst +
    deliveryCharge;

  // =========================================================
  // CONTINUE TO PAYMENT
  // =========================================================

  const handleContinuePayment = (e) => {
    e.preventDefault();

    // -------------------------------------------------------
    // CART CHECK
    // -------------------------------------------------------

    if (cart.length === 0) {
      alert(
        "Please add food items first."
      );

      navigate("/menu");

      return;
    }

    // -------------------------------------------------------
    // USER CHECK
    // -------------------------------------------------------

    if (!user) {
      alert(
        "User information not found. Please login again."
      );

      navigate("/login");

      return;
    }

    // -------------------------------------------------------
    // USER ID
    // -------------------------------------------------------

    const userId =
      user?.id ||
      user?.user_id ||
      user?.userId;

    if (!userId) {
      console.error(
        "ORDER USER:",
        user
      );

      alert(
        "User ID nahi mila. Please login again."
      );

      localStorage.removeItem("user");

      navigate("/login");

      return;
    }

    // -------------------------------------------------------
    // NAME
    // -------------------------------------------------------

    if (!name.trim()) {
      alert(
        "Please enter your name."
      );

      return;
    }

    // -------------------------------------------------------
    // PHONE
    // -------------------------------------------------------

    if (!phone.trim()) {
      alert(
        "Please enter your mobile number."
      );

      return;
    }

    // -------------------------------------------------------
    // PHONE VALIDATION
    // -------------------------------------------------------

    const cleanPhone =
      phone.replace(/\D/g, "");

    if (cleanPhone.length !== 10) {
      alert(
        "Please enter a valid 10 digit mobile number."
      );

      return;
    }

    // -------------------------------------------------------
    // ADDRESS
    // -------------------------------------------------------

    if (!address.trim()) {
      alert(
        "Please enter delivery address."
      );

      return;
    }

    // =======================================================
    // PREPARE BACKEND-COMPATIBLE ORDER
    // =======================================================

    const orderData = {
      // -----------------------------------------------------
      // BACKEND FIELD
      // -----------------------------------------------------

      user_id: Number(userId),

      customer_name:
        name.trim(),

      customer_phone:
        cleanPhone,

      delivery_address:
        address.trim(),

      // Payment page baad me isko update kar sakta hai
      payment_method: "",

      // -----------------------------------------------------
      // ITEMS
      // -----------------------------------------------------

      items: cart.map((item) => ({
        name: item.name,

        price: Number(
          item.price || 0
        ),

        quantity: Number(
          item.quantity || 1
        ),
      })),

      // -----------------------------------------------------
      // BACKEND TOTAL
      // -----------------------------------------------------

      total: Number(totalAmount),

      // -----------------------------------------------------
      // BILL DETAILS
      // Ye payment page ke liye bhi available rahenge
      // -----------------------------------------------------

      subtotal: Number(subtotal),

      deliveryCharge:
        Number(deliveryCharge),

      gst: Number(gst),

      totalAmount:
        Number(totalAmount),

      // -----------------------------------------------------
      // EXTRA CUSTOMER DATA
      // -----------------------------------------------------

      customer: {
        name: name.trim(),

        phone: cleanPhone,

        address: address.trim(),
      },

      // -----------------------------------------------------
      // USER DATA
      // -----------------------------------------------------

      user: {
        id: Number(userId),

        name:
          user.name || name.trim(),

        email:
          user.email || "",
        
        phone: cleanPhone,
      },

      // -----------------------------------------------------
      // DATE / TIME
      // -----------------------------------------------------

      createdAt:
        new Date().toISOString(),
    };

    // -------------------------------------------------------
    // DEBUG
    // -------------------------------------------------------

    console.log(
      "FINAL ORDER DATA:",
      orderData
    );

    // -------------------------------------------------------
    // SAVE PENDING ORDER
    // -------------------------------------------------------

    localStorage.setItem(
      "pendingOrder",
      JSON.stringify(orderData)
    );

    // -------------------------------------------------------
    // GO PAYMENT
    // -------------------------------------------------------

    navigate("/payment");
  };

  // =========================================================
  // EMPTY CART
  // =========================================================

  if (cart.length === 0) {
    return (
      <div className="order-page">

        <div className="order-card empty-order">

          <div className="order-logo">
            🍽️
          </div>

          <h1>
            Your Cart is Empty
          </h1>

          <p>
            Please select some delicious
            food from our menu.
          </p>

          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              navigate("/menu")
            }
          >
            ← Back to Menu
          </button>

        </div>

      </div>
    );
  }

  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="order-page">

      <div className="order-card">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="order-header">

          <button
            type="button"
            className="back-btn"
            onClick={() =>
              navigate("/menu")
            }
          >
            ← Back to Menu
          </button>

          <div>
            <h1>
              🛒 Your Order
            </h1>

            <p>
              Musafir Cafe
            </p>
          </div>

        </div>

        {/* =================================================
            CART
        ================================================= */}

        <section className="cart-section">

          <h2>
            🍽️ Selected Food
          </h2>

          {cart.map((item) => {

            const quantity =
              Number(
                item.quantity || 1
              );

            const itemTotal =
              Number(
                item.price || 0
              ) * quantity;

            return (
              <div
                className="cart-item"
                key={item.id}
              >

                {/* IMAGE */}

                <img
                  src={
                    item.image ||
                    "/images/food-placeholder.png"
                  }
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.src =
                      "/images/food-placeholder.png";
                  }}
                />

                {/* INFO */}

                <div className="cart-item-info">

                  <h3>
                    {item.name}
                  </h3>

                  <p>
                    ₹
                    {Number(item.price)}{" "}
                    per item
                  </p>

                  {/* QUANTITY */}

                  <div className="quantity-box">

                    <button
                      type="button"
                      onClick={() =>
                        decreaseQuantity(
                          item.id
                        )
                      }
                    >
                      −
                    </button>

                    <span>
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        increaseQuantity(
                          item.id
                        )
                      }
                    >
                      +
                    </button>

                  </div>

                </div>

                {/* RIGHT */}

                <div className="cart-item-right">

                  <strong>
                    ₹{itemTotal}
                  </strong>

                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() =>
                      removeItem(
                        item.id
                      )
                    }
                  >
                    Remove
                  </button>

                </div>

              </div>
            );
          })}

        </section>

        {/* =================================================
            DELIVERY DETAILS
        ================================================= */}

        <section className="delivery-section">

          <h2>
            📍 Delivery Details
          </h2>

          <form
            onSubmit={
              handleContinuePayment
            }
          >

            {/* NAME */}

            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) =>
                setName(
                  e.target.value
                )
              }
              required
            />

            {/* PHONE */}

            <input
              type="tel"
              placeholder="Mobile Number"
              value={phone}
              onChange={(e) =>
                setPhone(
                  e.target.value
                )
              }
              maxLength={10}
              required
            />

            {/* ADDRESS */}

            <textarea
              placeholder="Delivery Address"
              value={address}
              onChange={(e) =>
                setAddress(
                  e.target.value
                )
              }
              rows="4"
              required
            />

            {/* =================================================
                FINAL BILL
            ================================================= */}

            <div className="final-bill">

              <h2>
                🧾 Final Bill
              </h2>

              <div className="bill-row">

                <span>
                  Subtotal
                </span>

                <strong>
                  ₹{subtotal}
                </strong>

              </div>

              <div className="bill-row">

                <span>
                  Delivery Charge
                </span>

                <strong>
                  ₹{deliveryCharge}
                </strong>

              </div>

              <div className="bill-row">

                <span>
                  GST (5%)
                </span>

                <strong>
                  ₹{gst}
                </strong>

              </div>

              <div className="bill-line"></div>

              <div className="bill-total">

                <span>
                  Total Amount
                </span>

                <strong>
                  ₹{totalAmount}
                </strong>

              </div>

            </div>

            {/* =================================================
                PAYMENT BUTTON
            ================================================= */}

            <button
              type="submit"
              className="payment-btn"
            >
              Continue to Payment • ₹
              {totalAmount}
            </button>

          </form>

        </section>

      </div>

    </div>
  );
}

export default Order;