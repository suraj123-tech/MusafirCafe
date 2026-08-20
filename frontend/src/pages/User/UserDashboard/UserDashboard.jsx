import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./UserDashboard.css";

const API_URL = "http://127.0.0.1:8000";

function UserDashboard() {
  const navigate = useNavigate();

  // =========================================================
  // STATE
  // =========================================================

  const [user, setUser] = useState(null);

  const [activeOrders, setActiveOrders] = useState([]);
  const [previousOrders, setPreviousOrders] = useState([]);

  const [bookings, setBookings] = useState([]);
  const [previousBookings, setPreviousBookings] = useState([]);

  const [stats, setStats] = useState({
    total_orders: 0,
    total_spending: 0,
    total_bookings: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // =========================================================
  // GET LOGGED USER
  // =========================================================

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    try {
      const loggedUser = JSON.parse(savedUser);

      if (!loggedUser || !loggedUser.id) {
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      setUser(loggedUser);

      fetchDashboard(loggedUser.id);
    } catch (err) {
      console.error("USER DATA ERROR:", err);

      localStorage.removeItem("user");
      navigate("/login");
    }
  }, [navigate]);

  // =========================================================
  // FETCH USER DASHBOARD
  // =========================================================

  const fetchDashboard = async (userId, isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      console.log(
        "Fetching dashboard:",
        `${API_URL}/api/users/${userId}/dashboard`
      );

      const response = await fetch(
        `${API_URL}/api/users/${userId}/dashboard`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        }
      );

      // =====================================================
      // RESPONSE CHECK
      // =====================================================

      let data = {};

      try {
        data = await response.json();
      } catch (jsonError) {
        console.error("JSON RESPONSE ERROR:", jsonError);
      }

      console.log("USER DASHBOARD STATUS:", response.status);
      console.log("USER DASHBOARD RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            `Server error: ${response.status}`
        );
      }

      // =====================================================
      // USER
      // =====================================================

      if (data.user) {
        setUser(data.user);

        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      }

      // =====================================================
      // STATS
      // =====================================================

      const dashboardStats = data.stats || {};

      setStats({
        total_orders:
          Number(
            dashboardStats.total_orders ??
              data.total_orders ??
              0
          ) || 0,

        total_spending:
          Number(
            dashboardStats.total_spending ??
              dashboardStats.total_revenue ??
              data.total_spending ??
              0
          ) || 0,

        total_bookings:
          Number(
            dashboardStats.total_bookings ??
              data.total_bookings ??
              0
          ) || 0,
      });

      // =====================================================
      // CURRENT / RECENT ORDERS
      // =====================================================

      const currentOrders =
        Array.isArray(data.present_orders)
          ? data.present_orders
          : Array.isArray(data.recent_orders)
          ? data.recent_orders
          : Array.isArray(data.current_orders)
          ? data.current_orders
          : Array.isArray(data.active_orders)
          ? data.active_orders
          : [];

      console.log(
        "CURRENT / RECENT ORDERS:",
        currentOrders
      );

      setActiveOrders(currentOrders);

      // =====================================================
      // PREVIOUS ORDERS
      // =====================================================

      const oldOrders =
        Array.isArray(data.previous_orders)
          ? data.previous_orders
          : Array.isArray(data.completed_orders)
          ? data.completed_orders
          : Array.isArray(data.order_history)
          ? data.order_history
          : [];

      console.log(
        "PREVIOUS ORDERS:",
        oldOrders
      );

      setPreviousOrders(oldOrders);

      // =====================================================
      // CURRENT BOOKINGS
      // =====================================================

      const currentBookings =
        Array.isArray(data.current_bookings)
          ? data.current_bookings
          : Array.isArray(data.present_bookings)
          ? data.present_bookings
          : Array.isArray(data.bookings)
          ? data.bookings
          : [];

      console.log(
        "CURRENT BOOKINGS:",
        currentBookings
      );

      setBookings(currentBookings);

      // =====================================================
      // PREVIOUS BOOKINGS
      // =====================================================

      const oldBookings =
        Array.isArray(data.previous_bookings)
          ? data.previous_bookings
          : Array.isArray(data.booking_history)
          ? data.booking_history
          : [];

      console.log(
        "PREVIOUS BOOKINGS:",
        oldBookings
      );

      setPreviousBookings(oldBookings);

    } catch (err) {
      console.error(
        "DASHBOARD ERROR:",
        err
      );

      // =====================================================
      // BETTER ERROR MESSAGE
      // =====================================================

      if (
        err instanceof TypeError &&
        err.message.includes("fetch")
      ) {
        setError(
          "Backend server se connection nahi ho raha. Check karo ki FastAPI server port 8000 par running hai."
        );
      } else {
        setError(
          err.message ||
            "Unable to connect to server."
        );
      }

      // Keep old data instead of destroying it
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // =========================================================
  // REFRESH
  // =========================================================

  const handleRefresh = () => {
    if (!user?.id) {
      return;
    }

    fetchDashboard(user.id, true);
  };

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = () => {
    localStorage.removeItem("user");

    navigate("/login");
  };

  // =========================================================
  // FORMAT STATUS
  // =========================================================

  const formatStatus = (status) => {
    if (!status) {
      return "Pending";
    }

    return status
      .toString()
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      );
  };

  // =========================================================
  // STATUS CLASS
  // =========================================================

  const getStatusClass = (status) => {
    const value =
      status?.toString().toLowerCase();

    if (
      value === "delivered" ||
      value === "completed" ||
      value === "confirmed" ||
      value === "ready"
    ) {
      return "delivered";
    }

    if (
      value === "cancelled" ||
      value === "canceled"
    ) {
      return "cancelled";
    }

    if (
      value === "preparing"
    ) {
      return "preparing";
    }

    return "pending";
  };

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (date) => {
    if (!date) {
      return "Date not available";
    }

    try {
      const parsedDate = new Date(date);

      if (
        Number.isNaN(
          parsedDate.getTime()
        )
      ) {
        return date;
      }

      return parsedDate.toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      );
    } catch {
      return date;
    }
  };

  // =========================================================
  // FORMAT TIME
  // =========================================================

  const formatTime = (time) => {
    if (!time) {
      return "Time not available";
    }

    return time.toString();
  };

  // =========================================================
  // FORMAT MONEY
  // =========================================================

  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString(
      "en-IN",
      {
        maximumFractionDigits: 2,
      }
    );
  };

  // =========================================================
  // FORMAT ORDER ITEMS
  // =========================================================

  const formatOrderItems = (items) => {
    if (!items) {
      return "No item information";
    }

    // Backend JSON string
    if (typeof items === "string") {
      try {
        const parsed = JSON.parse(items);

        if (Array.isArray(parsed)) {
          return parsed
            .map((item) => {
              const name =
                item?.name ||
                item?.item_name ||
                "Item";

              const quantity =
                item?.quantity ||
                item?.qty ||
                1;

              return `${name} × ${quantity}`;
            })
            .join(", ");
        }

        return items;
      } catch {
        return items;
      }
    }

    // Backend array
    if (Array.isArray(items)) {
      return items
        .map((item) => {
          const name =
            item?.name ||
            item?.item_name ||
            "Item";

          const quantity =
            item?.quantity ||
            item?.qty ||
            1;

          return `${name} × ${quantity}`;
        })
        .join(", ");
    }

    return "No item information";
  };

  // =========================================================
  // GET ORDER NUMBER
  // =========================================================

  const getOrderNumber = (order) => {
    return (
      order?.order_number ||
      order?.order_no ||
      order?.order_id ||
      `Order #${order?.id || "N/A"}`
    );
  };

  // =========================================================
  // GET ORDER TOTAL
  // =========================================================

  const getOrderTotal = (order) => {
    return (
      order?.total ??
      order?.total_amount ??
      order?.amount ??
      order?.grand_total ??
      0
    );
  };

  // =========================================================
  // GET ORDER DATE
  // =========================================================

  const getOrderDate = (order) => {
    return (
      order?.order_date ||
      order?.created_at ||
      order?.date ||
      null
    );
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="user-dashboard-loading">
        <div className="loading-spinner"></div>

        <h2>
          Loading Dashboard...
        </h2>

        <p>
          Please wait while we load your
          account.
        </p>
      </div>
    );
  }

  // =========================================================
  // USER NOT FOUND
  // =========================================================

  if (!user) {
    return null;
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="user-dashboard">

      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <aside className="user-sidebar">

        {/* LOGO */}

        <div className="user-logo">

          <img
            src="/logo.png"
            alt="Musafir Cafe"
          />

          <h2>
            Musafir Cafe
          </h2>

        </div>

        {/* PROFILE */}

        <div className="user-profile-small">

          <div className="user-avatar">
            {user.name
              ?.charAt(0)
              .toUpperCase() || "U"}
          </div>

          <h3>
            {user.name}
          </h3>

          <p>
            {user.email}
          </p>

        </div>

        {/* NAVIGATION */}

        <nav className="user-nav">

          <button
            className="active"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
          >
            🏠 Dashboard
          </button>

          <button
            onClick={() =>
              document
                .getElementById(
                  "active-orders"
                )
                ?.scrollIntoView({
                  behavior: "smooth",
                })
            }
          >
            🛒 Current Orders
          </button>

          <button
            onClick={() =>
              document
                .getElementById(
                  "previous-orders"
                )
                ?.scrollIntoView({
                  behavior: "smooth",
                })
            }
          >
            📦 Previous Orders
          </button>

          <button
            onClick={() =>
              document
                .getElementById(
                  "bookings"
                )
                ?.scrollIntoView({
                  behavior: "smooth",
                })
            }
          >
            📅 My Bookings
          </button>

          <button
            onClick={() =>
              document
                .getElementById(
                  "profile"
                )
                ?.scrollIntoView({
                  behavior: "smooth",
                })
            }
          >
            👤 My Profile
          </button>

          <button
            onClick={() =>
              navigate("/menu")
            }
          >
            🍽️ Order Food
          </button>

        </nav>

        {/* LOGOUT */}

        <button
          className="user-logout"
          onClick={handleLogout}
        >
          🚪 Logout
        </button>

      </aside>

      {/* =====================================================
          MAIN
      ====================================================== */}

      <main className="user-main">

        {/* HEADER */}

        <header className="user-header">

          <div>

            <h1>
              Welcome, {user.name} 👋
            </h1>

            <p>
              Manage your orders, bookings
              and profile
            </p>

          </div>

          <div className="header-actions">

            <button
              className="refresh-btn"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              {refreshing
                ? "⟳ Refreshing..."
                : "↻ Refresh"}
            </button>

            <div className="header-user">

              <div className="header-avatar">
                {user.name
                  ?.charAt(0)
                  .toUpperCase() || "U"}
              </div>

              <span>
                {user.name}
              </span>

            </div>

          </div>

        </header>

        {/* ERROR */}

        {error && (
          <div className="dashboard-error">

            <strong>
              ⚠️ Unable to load data
            </strong>

            <p>
              {error}
            </p>

            <button
              onClick={handleRefresh}
            >
              Try Again
            </button>

          </div>
        )}

        {/* ===================================================
            STATS
        ==================================================== */}

        <section className="user-stats">

          <div className="user-stat-card">

            <div className="stat-icon">
              🛒
            </div>

            <div>
              <h3>
                {stats.total_orders}
              </h3>

              <p>
                Total Orders
              </p>
            </div>

          </div>

          <div className="user-stat-card">

            <div className="stat-icon">
              🔥
            </div>

            <div>

              <h3>
                {activeOrders.length}
              </h3>

              <p>
                Current Orders
              </p>

            </div>

          </div>

          <div className="user-stat-card">

            <div className="stat-icon">
              📅
            </div>

            <div>

              <h3>
                {stats.total_bookings}
              </h3>

              <p>
                Total Bookings
              </p>

            </div>

          </div>

          <div className="user-stat-card">

            <div className="stat-icon">
              💰
            </div>

            <div>

              <h3>
                ₹{formatMoney(
                  stats.total_spending
                )}
              </h3>

              <p>
                Total Spent
              </p>

            </div>

          </div>

        </section>

        {/* ===================================================
            PROFILE
        ==================================================== */}

        <section
          className="user-section"
          id="profile"
        >

          <div className="section-title">

            <div>

              <h2>
                👤 My Profile
              </h2>

              <p>
                Your account information
              </p>

            </div>

          </div>

          <div className="profile-card">

            <div className="large-avatar">
              {user.name
                ?.charAt(0)
                .toUpperCase() || "U"}
            </div>

            <div className="profile-info">

              <div>
                <span>Name</span>

                <strong>
                  {user.name ||
                    "Not Available"}
                </strong>
              </div>

              <div>
                <span>Email</span>

                <strong>
                  {user.email ||
                    "Not Available"}
                </strong>
              </div>

              <div>
                <span>Phone</span>

                <strong>
                  {user.phone ||
                    user.mobile ||
                    "Not Available"}
                </strong>
              </div>

              <div>
                <span>Account Status</span>

                <strong className="status-active">
                  {formatStatus(
                    user.status ||
                      "active"
                  )}
                </strong>
              </div>

              <div>
                <span>Member Since</span>

                <strong>
                  {formatDate(
                    user.created_at
                  )}
                </strong>
              </div>

            </div>

          </div>

        </section>

        {/* ===================================================
            CURRENT / RECENT ORDERS
        ==================================================== */}

        <section
          className="user-section"
          id="active-orders"
        >

          <div className="section-title">

            <div>

              <h2>
                🛒 Current / Recent Orders
              </h2>

              <p>
                Your latest active orders
              </p>

            </div>

            <button
              className="order-food-btn"
              onClick={() =>
                navigate("/menu")
              }
            >
              + Order Food
            </button>

          </div>

          {/* =================================================
              NO ORDERS
          ================================================= */}

          {activeOrders.length === 0 ? (

            <div className="empty-card">

              <div className="empty-icon">
                🍽️
              </div>

              <h3>
                No Current Orders
              </h3>

              <p>
                You don't have any active
                orders right now.
              </p>

              <button
                onClick={() =>
                  navigate("/menu")
                }
              >
                Order Now
              </button>

            </div>

          ) : (

            /* =================================================
               ORDERS LIST
            ================================================= */

            <div className="orders-list">

              {activeOrders.map(
                (order, index) => (

                  <div
                    className="order-card-user"
                    key={
                      order?.id ||
                      order?.order_id ||
                      index
                    }
                  >

                    {/* LEFT */}

                    <div className="order-left">

                      <div className="order-icon">
                        🛒
                      </div>

                      <div>

                        <h3>
                          {getOrderNumber(
                            order
                          )}
                        </h3>

                        <p>
                          {formatOrderItems(
                            order?.items ||
                              order?.order_items
                          )}
                        </p>

                        <small>
                          📅{" "}
                          {formatDate(
                            getOrderDate(
                              order
                            )
                          )}
                        </small>

                        {order?.order_time && (
                          <small>
                            {" "}
                            ⏰{" "}
                            {formatTime(
                              order.order_time
                            )}
                          </small>
                        )}

                      </div>

                    </div>

                    {/* MIDDLE */}

                    <div className="order-middle">

                      <strong>
                        ₹
                        {formatMoney(
                          getOrderTotal(
                            order
                          )
                        )}
                      </strong>

                      <span
                        className={`order-status ${getStatusClass(
                          order?.status
                        )}`}
                      >
                        {formatStatus(
                          order?.status
                        )}
                      </span>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </section>

        {/* ===================================================
            PREVIOUS ORDERS
        ==================================================== */}

        <section
          className="user-section"
          id="previous-orders"
        >

          <div className="section-title">

            <div>

              <h2>
                📦 Previous Orders
              </h2>

              <p>
                Your complete order history
              </p>

            </div>

          </div>

          {previousOrders.length === 0 ? (

            <div className="empty-card">

              <div className="empty-icon">
                📦
              </div>

              <h3>
                No Previous Orders
              </h3>

              <p>
                Your completed orders will
                appear here.
              </p>

            </div>

          ) : (

            <div className="orders-list">

              {previousOrders.map(
                (order, index) => (

                  <div
                    className="order-card-user"
                    key={
                      order?.id ||
                      order?.order_id ||
                      index
                    }
                  >

                    <div className="order-left">

                      <div className="order-icon">
                        📦
                      </div>

                      <div>

                        <h3>
                          {getOrderNumber(
                            order
                          )}
                        </h3>

                        <p>
                          {formatOrderItems(
                            order?.items ||
                              order?.order_items
                          )}
                        </p>

                        <small>
                          📅{" "}
                          {formatDate(
                            getOrderDate(
                              order
                            )
                          )}
                        </small>

                      </div>

                    </div>

                    <div className="order-middle">

                      <strong>
                        ₹
                        {formatMoney(
                          getOrderTotal(
                            order
                          )
                        )}
                      </strong>

                      <span
                        className={`order-status ${getStatusClass(
                          order?.status
                        )}`}
                      >
                        {formatStatus(
                          order?.status
                        )}
                      </span>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </section>

        {/* ===================================================
            CURRENT BOOKINGS
        ==================================================== */}

        <section
          className="user-section"
          id="bookings"
        >

          <div className="section-title">

            <div>

              <h2>
                📅 My Bookings
              </h2>

              <p>
                Your current cafe reservations
              </p>

            </div>

            <button
              className="order-food-btn"
              onClick={() =>
                navigate("/booking")
              }
            >
              + New Booking
            </button>

          </div>

          {bookings.length === 0 ? (

            <div className="empty-card">

              <div className="empty-icon">
                📅
              </div>

              <h3>
                No Current Bookings
              </h3>

              <p>
                You don't have any active
                table bookings.
              </p>

              <button
                onClick={() =>
                  navigate("/booking")
                }
              >
                Book a Table
              </button>

            </div>

          ) : (

            <div className="booking-grid">

              {bookings.map(
                (booking, index) => (

                  <div
                    className="booking-card-user"
                    key={
                      booking?.id ||
                      index
                    }
                  >

                    <div className="booking-top">

                      <span>
                        BOOK-
                        {booking?.id ||
                          "N/A"}
                      </span>

                      <span
                        className={`booking-status ${getStatusClass(
                          booking?.status
                        )}`}
                      >
                        {formatStatus(
                          booking?.status
                        )}
                      </span>

                    </div>

                    <div className="booking-details">

                      <div>
                        <span>
                          📅 Date
                        </span>

                        <strong>
                          {formatDate(
                            booking?.booking_date ||
                              booking?.date
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>
                          ⏰ Time
                        </span>

                        <strong>
                          {booking?.booking_time ||
                            booking?.time ||
                            "Not Available"}
                        </strong>
                      </div>

                      <div>
                        <span>
                          👥 Guests
                        </span>

                        <strong>
                          {booking?.guests ||
                            booking?.number_of_guests ||
                            1}
                        </strong>
                      </div>

                      <div>
                        <span>
                          🪑 Table
                        </span>

                        <strong>
                          {booking?.table_number ||
                            booking?.table_no ||
                            "Not Assigned"}
                        </strong>
                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </section>

        {/* ===================================================
            PREVIOUS BOOKINGS
        ==================================================== */}

        <section className="user-section">

          <div className="section-title">

            <div>

              <h2>
                📋 Previous Bookings
              </h2>

              <p>
                Your booking history
              </p>

            </div>

          </div>

          {previousBookings.length === 0 ? (

            <div className="empty-card small-empty">

              <div className="empty-icon">
                📋
              </div>

              <h3>
                No Previous Bookings
              </h3>

              <p>
                Your previous reservations
                will appear here.
              </p>

            </div>

          ) : (

            <div className="booking-grid">

              {previousBookings.map(
                (booking, index) => (

                  <div
                    className="booking-card-user"
                    key={
                      booking?.id ||
                      index
                    }
                  >

                    <div className="booking-top">

                      <span>
                        BOOK-
                        {booking?.id ||
                          "N/A"}
                      </span>

                      <span
                        className={`booking-status ${getStatusClass(
                          booking?.status
                        )}`}
                      >
                        {formatStatus(
                          booking?.status
                        )}
                      </span>

                    </div>

                    <div className="booking-details">

                      <div>
                        <span>
                          📅 Date
                        </span>

                        <strong>
                          {formatDate(
                            booking?.booking_date ||
                              booking?.date
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>
                          ⏰ Time
                        </span>

                        <strong>
                          {booking?.booking_time ||
                            booking?.time ||
                            "Not Available"}
                        </strong>
                      </div>

                      <div>
                        <span>
                          👥 Guests
                        </span>

                        <strong>
                          {booking?.guests ||
                            booking?.number_of_guests ||
                            1}
                        </strong>
                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </section>

        {/* FOOTER */}

        <footer className="user-footer">
          © 2026 Musafir Cafe.
          All rights reserved.
        </footer>

      </main>

    </div>
  );
}

export default UserDashboard;