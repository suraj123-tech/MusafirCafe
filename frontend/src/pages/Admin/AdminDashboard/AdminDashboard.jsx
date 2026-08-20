import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminDashboard.css";

const API_URL = "http://127.0.0.1:8000";

function AdminDashboard() {
  const [stats, setStats] = useState({
    total_users: 0,
    total_orders: 0,
    total_bookings: 0,
    total_revenue: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // LOAD DASHBOARD DATA
  // =====================================================

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      // =================================================
      // DASHBOARD
      // =================================================

      const dashboardResponse = await fetch(
        `${API_URL}/api/admin/dashboard`
      );

      const dashboardData = await dashboardResponse.json();

      console.log("ADMIN DASHBOARD:", dashboardData);

      if (!dashboardResponse.ok) {
        throw new Error(
          dashboardData.detail ||
            "Dashboard data load nahi hua."
        );
      }

      if (dashboardData.success) {
        setStats({
          total_users:
            dashboardData.stats?.total_users || 0,

          total_orders:
            dashboardData.stats?.total_orders || 0,

          total_bookings:
            dashboardData.stats?.total_bookings || 0,

          total_revenue:
            dashboardData.stats?.total_revenue || 0,
        });

        setRecentOrders(
          Array.isArray(dashboardData.recent_orders)
            ? dashboardData.recent_orders
            : []
        );

        setRecentBookings(
          Array.isArray(dashboardData.recent_bookings)
            ? dashboardData.recent_bookings
            : []
        );
      }

      // =================================================
      // USERS
      // =================================================

      const usersResponse = await fetch(
        `${API_URL}/api/admin/users`
      );

      const usersData = await usersResponse.json();

      console.log("ADMIN USERS:", usersData);

      if (usersResponse.ok) {
        setRecentUsers(
          Array.isArray(usersData.users)
            ? usersData.users.slice(0, 10)
            : []
        );
      } else {
        setRecentUsers([]);
      }
    } catch (err) {
      console.error("ADMIN DASHBOARD ERROR:", err);

      setError(
        err.message ||
          "Dashboard load nahi ho raha."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadDashboard();
  }, []);

  // =====================================================
  // FORMAT REVENUE
  // =====================================================

  const formatRevenue = (amount) => {
    return `₹${Number(amount || 0).toLocaleString(
      "en-IN"
    )}`;
  };

  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (status) => {
    return String(status || "pending")
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  // =====================================================
  // STATUS TEXT
  // =====================================================

  const getStatusText = (status) => {
    const value = String(status || "pending");

    return (
      value.charAt(0).toUpperCase() +
      value.slice(1)
    );
  };

  // =====================================================
  // DATE FORMAT
  // =====================================================

  const formatDate = (date) => {
    if (!date) {
      return "N/A";
    }

    try {
      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
        return date;
      }

      return parsedDate.toLocaleDateString("en-IN");
    } catch {
      return date;
    }
  };

  // =====================================================
  // ITEMS FORMAT
  // =====================================================

  const formatItems = (items) => {
    if (!items) {
      return "N/A";
    }

    // If backend sends array
    if (Array.isArray(items)) {
      return items
        .map((item) => {
          if (typeof item === "string") {
            return item;
          }

          return (
            item.name ||
            item.item_name ||
            "Item"
          );
        })
        .join(", ");
    }

    // If backend sends JSON string
    if (typeof items === "string") {
      try {
        const parsed = JSON.parse(items);

        if (Array.isArray(parsed)) {
          return parsed
            .map((item) => {
              if (typeof item === "string") {
                return item;
              }

              return (
                item.name ||
                item.item_name ||
                "Item"
              );
            })
            .join(", ");
        }

        return items;
      } catch {
        return items;
      }
    }

    return String(items);
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-box">
          <div className="loading-icon">
            ⏳
          </div>

          <h2>
            Loading Dashboard...
          </h2>

          <p>
            Please wait
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="admin-dashboard">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="admin-sidebar">

        <div className="admin-logo">

          <img
            src="/logo.png"
            alt="Musafir Cafe"
          />

          <div>
            <h2>
              Musafir Cafe
            </h2>

            <span>
              Admin Panel
            </span>
          </div>

        </div>

        <nav className="admin-nav">

          <Link
            to="/admin/dashboard"
            className="active"
          >
            📊 Dashboard
          </Link>

          <Link to="/admin/orders">
            🛒 Orders
          </Link>

          <Link to="/admin/bookings">
            📅 Bookings
          </Link>

          <Link to="/admin/menu">
            🍔 Menu
          </Link>

          <Link to="/admin/users">
            👥 Users
          </Link>

          <Link to="/admin/messages">
            💬 Messages
          </Link>

        </nav>

        <Link
          to="/"
          className="admin-logout"
        >
          🚪 Logout
        </Link>

      </aside>

      {/* =================================================
          MAIN
      ================================================= */}

      <main className="admin-main">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="admin-header">

          <div>
            <h1>
              Dashboard
            </h1>

            <p>
              Welcome to Musafir Cafe Admin Panel
            </p>
          </div>

          <div className="admin-header-right">

            <button
              type="button"
              className="dashboard-refresh-btn"
              onClick={loadDashboard}
            >
              🔄 Refresh
            </button>

            <div className="admin-profile">
              👤 Admin
            </div>

          </div>

        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="admin-error">
            ❌ {error}
          </div>
        )}

        {/* =================================================
            STAT CARDS
        ================================================= */}

        <div className="stats-grid">

          {/* ORDERS */}

          <div className="stat-card orders-stat">

            <div className="stat-icon">
              🛒
            </div>

            <div className="stat-content">

              <h3>
                Total Orders
              </h3>

              <strong>
                {stats.total_orders}
              </strong>

              <span>
                All customer orders
              </span>

            </div>

          </div>

          {/* BOOKINGS */}

          <div className="stat-card bookings-stat">

            <div className="stat-icon">
              📅
            </div>

            <div className="stat-content">

              <h3>
                Total Bookings
              </h3>

              <strong>
                {stats.total_bookings}
              </strong>

              <span>
                Table reservations
              </span>

            </div>

          </div>

          {/* USERS */}

          <div className="stat-card users-stat">

            <div className="stat-icon">
              👥
            </div>

            <div className="stat-content">

              <h3>
                Total Users
              </h3>

              <strong>
                {stats.total_users}
              </strong>

              <span>
                Registered customers
              </span>

            </div>

          </div>

          {/* REVENUE */}

          <div className="stat-card revenue-stat">

            <div className="stat-icon">
              💰
            </div>

            <div className="stat-content">

              <h3>
                Total Revenue
              </h3>

              <strong>
                {formatRevenue(
                  stats.total_revenue
                )}
              </strong>

              <span>
                From non-cancelled orders
              </span>

            </div>

          </div>

        </div>

        {/* =================================================
            RECENT ORDERS
        ================================================= */}

        <section className="admin-section">

          <div className="section-title">

            <div>
              <h2>
                Recent Orders
              </h2>

              <p>
                Latest customer orders
              </p>
            </div>

            <Link to="/admin/orders">
              View All →
            </Link>

          </div>

          <div className="table-container">

            <table className="admin-table">

              <thead>
                <tr>

                  <th>
                    Order ID
                  </th>

                  <th>
                    Customer
                  </th>

                  <th>
                    Items
                  </th>

                  <th>
                    Amount
                  </th>

                  <th>
                    Date
                  </th>

                  <th>
                    Status
                  </th>

                </tr>
              </thead>

              <tbody>

                {recentOrders.length === 0 ? (

                  <tr>
                    <td
                      colSpan="6"
                      className="empty-table"
                    >
                      🛒 No orders found
                    </td>
                  </tr>

                ) : (

                  recentOrders.map((order) => (

                    <tr key={order.id}>

                      <td>
                        <strong>
                          #
                          {order.order_number ||
                            order.id}
                        </strong>
                      </td>

                      <td>
                        {order.customer_name ||
                          order.name ||
                          "Unknown"}
                      </td>

                      <td>
                        {formatItems(
                          order.items
                        )}
                      </td>

                      <td>
                        <strong>
                          {formatRevenue(
                            order.total
                          )}
                        </strong>
                      </td>

                      <td>
                        {formatDate(
                          order.order_date
                        )}
                      </td>

                      <td>
                        <span
                          className={`status ${getStatusClass(
                            order.status
                          )}`}
                        >
                          {getStatusText(
                            order.status
                          )}
                        </span>
                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* =================================================
            RECENT BOOKINGS
        ================================================= */}

        <section className="admin-section">

          <div className="section-title">

            <div>
              <h2>
                Recent Bookings
              </h2>

              <p>
                Latest table reservations
              </p>
            </div>

            <Link to="/admin/bookings">
              View All →
            </Link>

          </div>

          <div className="table-container">

            <table className="admin-table">

              <thead>
                <tr>

                  <th>
                    Booking ID
                  </th>

                  <th>
                    Customer
                  </th>

                  <th>
                    Phone
                  </th>

                  <th>
                    Date
                  </th>

                  <th>
                    Time
                  </th>

                  <th>
                    Guests
                  </th>

                  <th>
                    Status
                  </th>

                </tr>
              </thead>

              <tbody>

                {recentBookings.length === 0 ? (

                  <tr>
                    <td
                      colSpan="7"
                      className="empty-table"
                    >
                      📅 No bookings found
                    </td>
                  </tr>

                ) : (

                  recentBookings.map(
                    (booking) => (

                      <tr
                        key={booking.id}
                      >

                        <td>
                          <strong>
                            #
                            {booking.booking_number ||
                              booking.id}
                          </strong>
                        </td>

                        <td>
                          <strong>
                            {booking.name ||
                              booking.customer_name ||
                              "Unknown"}
                          </strong>
                        </td>

                        <td>
                          {booking.phone ||
                            "N/A"}
                        </td>

                        <td>
                          {formatDate(
                            booking.date
                          )}
                        </td>

                        <td>
                          {booking.time ||
                            "N/A"}
                        </td>

                        <td>
                          {booking.guests ||
                            0}
                        </td>

                        <td>
                          <span
                            className={`status ${getStatusClass(
                              booking.status
                            )}`}
                          >
                            {getStatusText(
                              booking.status
                            )}
                          </span>
                        </td>

                      </tr>

                    )
                  )

                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* =================================================
            RECENT USERS
        ================================================= */}

        <section className="admin-section">

          <div className="section-title">

            <div>
              <h2>
                Recent Users
              </h2>

              <p>
                Latest registered customers
              </p>
            </div>

            <Link to="/admin/users">
              View All →
            </Link>

          </div>

          <div className="table-container">

            <table className="admin-table">

              <thead>
                <tr>

                  <th>
                    User ID
                  </th>

                  <th>
                    Name
                  </th>

                  <th>
                    Email
                  </th>

                  <th>
                    Phone
                  </th>

                  <th>
                    Status
                  </th>

                </tr>
              </thead>

              <tbody>

                {recentUsers.length === 0 ? (

                  <tr>
                    <td
                      colSpan="5"
                      className="empty-table"
                    >
                      👥 No users found
                    </td>
                  </tr>

                ) : (

                  recentUsers.map((user) => (

                    <tr key={user.id}>

                      <td>
                        <strong>
                          #{user.id}
                        </strong>
                      </td>

                      <td>
                        <strong>
                          {user.name ||
                            "Unknown"}
                        </strong>
                      </td>

                      <td>
                        {user.email ||
                          "N/A"}
                      </td>

                      <td>
                        {user.phone ||
                          "N/A"}
                      </td>

                      <td>

                        <span
                          className={`status ${getStatusClass(
                            user.status ||
                              "active"
                          )}`}
                        >
                          {getStatusText(
                            user.status ||
                              "active"
                          )}
                        </span>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </section>

      </main>

    </div>
  );
}

export default AdminDashboard;