import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Orders.css";

function Order() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // =====================================================
  // GET ALL ORDERS
  // =====================================================

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://127.0.0.1:8000/api/orders/"
      );

      const data = await response.json();

      console.log("ADMIN ORDERS RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to load orders"
        );
      }

      setOrders(
        Array.isArray(data.orders)
          ? data.orders
          : []
      );
    } catch (error) {
      console.error("GET ORDERS ERROR:", error);

      setOrders([]);

      alert(
        error.message ||
          "Unable to load orders"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD ORDERS
  // =====================================================

  useEffect(() => {
    fetchOrders();
  }, []);

  // =====================================================
  // UPDATE ORDER STATUS
  // =====================================================

  const changeStatus = async (
    orderId,
    newStatus
  ) => {
    try {
      setUpdatingId(orderId);

      const response = await fetch(
        `http://127.0.0.1:8000/api/orders/${orderId}/status?status=${encodeURIComponent(
          newStatus
        )}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      console.log(
        "STATUS UPDATE RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data.detail ||
            "Failed to update status"
        );
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: newStatus,
              }
            : order
        )
      );
    } catch (error) {
      console.error(
        "STATUS UPDATE ERROR:",
        error
      );

      alert(
        error.message ||
          "Unable to update order status"
      );
    } finally {
      setUpdatingId(null);
    }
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
  // FOOD ITEMS
  // =====================================================

  const getItems = (order) => {
    if (!Array.isArray(order.items)) {
      return [];
    }

    return order.items;
  };

  // =====================================================
  // FOOD ITEM NAMES
  // =====================================================

  const getItemNames = (order) => {
    const items = getItems(order);

    if (items.length === 0) {
      return "No item";
    }

    return items
      .map((item) => item.name)
      .join(", ");
  };

  // =====================================================
  // TOTAL QUANTITY
  // =====================================================

  const getTotalQuantity = (order) => {
    const items = getItems(order);

    return items.reduce(
      (total, item) =>
        total +
        Number(item.quantity || 1),
      0
    );
  };

  // =====================================================
  // REFRESH
  // =====================================================

  const handleRefresh = () => {
    fetchOrders();
  };

  // =====================================================
  // RETURN
  // =====================================================

  return (
    <div className="orders-page">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="orders-sidebar">

        <div className="orders-logo">

          <img
            src="/logo.png"
            alt="Musafir Cafe"
          />

          <h2>
            Musafir Cafe
          </h2>

        </div>

        <nav className="orders-nav">

          <Link to="/admin/dashboard">
            📊 Dashboard
          </Link>

          <Link
            to="/admin/orders"
            className="active"
          >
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
          className="orders-logout"
        >
          🚪 Logout
        </Link>

      </aside>

      {/* =================================================
          MAIN
      ================================================= */}

      <main className="orders-main">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="orders-header">

          <div className="orders-title">

            <h1>
              Orders
            </h1>

            <p>
              Manage all customer orders
            </p>

          </div>

          <div className="orders-header-actions">

            <button
              type="button"
              className="refresh-orders-btn"
              onClick={handleRefresh}
              disabled={loading}
            >
              {loading
                ? "⏳ Loading..."
                : "🔄 Refresh"}
            </button>

            <div className="order-count">

              <span>
                Total Orders
              </span>

              <strong>
                {orders.length}
              </strong>

            </div>

          </div>

        </div>

        {/* =================================================
            TABLE
        ================================================= */}

        <section className="orders-section">

          <div className="orders-table-container">

            <table className="orders-table">

              <thead>

                <tr>

                  <th>
                    Order ID
                  </th>

                  <th>
                    Customer
                  </th>

                  <th>
                    Phone
                  </th>

                  <th>
                    Address
                  </th>

                  <th>
                    Food Item
                  </th>

                  <th>
                    Qty
                  </th>

                  <th>
                    Amount
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Action
                  </th>

                </tr>

              </thead>

              <tbody>

                {/* =================================================
                    LOADING
                ================================================= */}

                {loading ? (

                  <tr>

                    <td
                      colSpan="9"
                      className="no-orders"
                    >

                      <div className="no-orders-icon">
                        ⏳
                      </div>

                      <h3>
                        Loading Orders...
                      </h3>

                    </td>

                  </tr>

                ) : orders.length === 0 ? (

                  /* =================================================
                     NO ORDERS
                  ================================================= */

                  <tr>

                    <td
                      colSpan="9"
                      className="no-orders"
                    >

                      <div className="no-orders-icon">
                        🛒
                      </div>

                      <h3>
                        No Orders Found
                      </h3>

                      <p>
                        अभी तक कोई customer order नहीं आया है।
                      </p>

                    </td>

                  </tr>

                ) : (

                  /* =================================================
                     ORDERS
                  ================================================= */

                  orders.map((order) => (

                    <tr key={order.id}>

                      {/* ORDER ID */}

                      <td className="order-id">

                        <strong>
                          #{order.order_number}
                        </strong>

                      </td>

                      {/* CUSTOMER */}

                      <td className="customer-name">

                        <strong>
                          {order.customer_name ||
                            order.user_name ||
                            "Unknown User"}
                        </strong>

                      </td>

                      {/* PHONE */}

                      <td className="customer-phone">

                        {order.customer_phone ||
                          order.phone ||
                          "Not available"}

                      </td>

                      {/* ADDRESS */}

                      <td className="customer-address">

  {order.delivery_address ||
    "Not available"}

</td>

                      {/* FOOD ITEMS */}

                      <td className="food-item">

                        {getItemNames(order)}

                      </td>

                      {/* QUANTITY */}

                      <td className="quantity">

                        {getTotalQuantity(order)}

                      </td>

                      {/* AMOUNT */}

                      <td className="amount">

                        ₹
                        {Number(
                          order.total || 0
                        ).toFixed(0)}

                      </td>

                      {/* STATUS */}

                      <td>

                        <span
                          className={`order-status ${getStatusClass(
                            order.status
                          )}`}
                        >
                          {String(
                            order.status ||
                              "pending"
                          )
                            .charAt(0)
                            .toUpperCase() +
                            String(
                              order.status ||
                                "pending"
                            ).slice(1)}
                        </span>

                      </td>

                      {/* ACTION */}

                      <td>

                        <select
                          className="order-status-select"
                          value={
                            order.status ||
                            "pending"
                          }
                          disabled={
                            updatingId ===
                            order.id
                          }
                          onChange={(e) =>
                            changeStatus(
                              order.id,
                              e.target.value
                            )
                          }
                        >

                          <option value="pending">
                            Pending
                          </option>

                          <option value="preparing">
                            Preparing
                          </option>

                          <option value="delivered">
                            Delivered
                          </option>

                          <option value="cancelled">
                            Cancelled
                          </option>

                        </select>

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

export default Order;