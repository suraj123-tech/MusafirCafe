import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const stats = [
    {
      title: "Total Orders",
      value: "125",
      icon: "🛒",
      color: "gold",
    },
    {
      title: "Total Bookings",
      value: "48",
      icon: "📅",
      color: "blue",
    },
    {
      title: "Total Users",
      value: "320",
      icon: "👥",
      color: "green",
    },
    {
      title: "Total Revenue",
      value: "₹85,450",
      icon: "💰",
      color: "purple",
    },
  ];

  const recentOrders = [
    {
      id: "#ORD-001",
      customer: "Rahul Sharma",
      item: "Farmhouse Pizza",
      amount: "₹349",
      status: "Delivered",
    },
    {
      id: "#ORD-002",
      customer: "Aman Khan",
      item: "Pure Coffee",
      amount: "₹149",
      status: "Pending",
    },
    {
      id: "#ORD-003",
      customer: "Priya Singh",
      item: "Chocolate Cake",
      amount: "₹249",
      status: "Preparing",
    },
    {
      id: "#ORD-004",
      customer: "Rohit Kumar",
      item: "Cheese Burger",
      amount: "₹199",
      status: "Delivered",
    },
  ];

  const recentBookings = [
    {
      id: "#BK-001",
      name: "Arjun Mehta",
      date: "08 Aug 2026",
      time: "07:30 PM",
      guests: "4",
      status: "Confirmed",
    },
    {
      id: "#BK-002",
      name: "Neha Sharma",
      date: "09 Aug 2026",
      time: "08:00 PM",
      guests: "2",
      status: "Pending",
    },
    {
      id: "#BK-003",
      name: "Vikas Singh",
      date: "10 Aug 2026",
      time: "06:30 PM",
      guests: "6",
      status: "Confirmed",
    },
  ];

  const handleLogout = () => {
    navigate("/admin");
  };

  return (
    <div className="admin-dashboard">

      {/* ================= SIDEBAR ================= */}

      <aside className="admin-sidebar">

        <div className="admin-brand">

          <div className="admin-brand-logo">
            ☕
          </div>

          <div>
            <h2>Musafir Cafe</h2>
            <span>Admin Panel</span>
          </div>

        </div>

        <nav className="admin-menu">

          <button
            className="admin-menu-item active"
            onClick={() => navigate("/admin/dashboard")}
          >
            <span>📊</span>
            Dashboard
          </button>

          <button
            className="admin-menu-item"
            onClick={() => navigate("/admin/orders")}
          >
            <span>🛒</span>
            Orders
          </button>

          <button
            className="admin-menu-item"
            onClick={() => navigate("/admin/bookings")}
          >
            <span>📅</span>
            Bookings
          </button>

          <button
            className="admin-menu-item"
            onClick={() => navigate("/admin/menu")}
          >
            <span>🍔</span>
            Menu
          </button>

          <button
            className="admin-menu-item"
            onClick={() => navigate("/admin/users")}
          >
            <span>👥</span>
            Users
          </button>

          <button
            className="admin-menu-item"
            onClick={() => navigate("/admin/messages")}
          >
            <span>💬</span>
            Messages
          </button>

        </nav>

        <button
          className="admin-logout"
          onClick={handleLogout}
        >
          <span>🚪</span>
          Logout
        </button>

      </aside>

      {/* ================= MAIN ================= */}

      <main className="admin-main">

        {/* Header */}

        <header className="admin-header">

          <div>
            <h1>Dashboard</h1>

            <p>
              Welcome back, Admin 👋
            </p>
          </div>

          <div className="admin-profile">

            <div className="admin-avatar">
              A
            </div>

            <div>
              <strong>Administrator</strong>
              <span>Super Admin</span>
            </div>

          </div>

        </header>

        {/* ================= STATS ================= */}

        <section className="stats-grid">

          {stats.map((stat, index) => (

            <div
              className={`stat-card ${stat.color}`}
              key={index}
            >

              <div className="stat-icon">
                {stat.icon}
              </div>

              <div className="stat-info">

                <span>
                  {stat.title}
                </span>

                <h2>
                  {stat.value}
                </h2>

                <small>
                  ↑ 12% from last month
                </small>

              </div>

            </div>

          ))}

        </section>

        {/* ================= RECENT ORDERS ================= */}

        <section className="dashboard-section">

          <div className="section-header">

            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer orders</p>
            </div>

            <button
              onClick={() => navigate("/admin/orders")}
            >
              View All
            </button>

          </div>

          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Item</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {recentOrders.map((order) => (

                  <tr key={order.id}>

                    <td>
                      <strong>{order.id}</strong>
                    </td>

                    <td>
                      {order.customer}
                    </td>

                    <td>
                      {order.item}
                    </td>

                    <td>
                      <strong>{order.amount}</strong>
                    </td>

                    <td>
                      <span
                        className={`status ${order.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {order.status}
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </section>

        {/* ================= RECENT BOOKINGS ================= */}

        <section className="dashboard-section">

          <div className="section-header">

            <div>
              <h2>Recent Bookings</h2>
              <p>Latest table reservations</p>
            </div>

            <button
              onClick={() => navigate("/admin/bookings")}
            >
              View All
            </button>

          </div>

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>Booking ID</th>
                  <th>Name</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Guests</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {recentBookings.map((booking) => (

                  <tr key={booking.id}>

                    <td>
                      <strong>{booking.id}</strong>
                    </td>

                    <td>
                      {booking.name}
                    </td>

                    <td>
                      {booking.date}
                    </td>

                    <td>
                      {booking.time}
                    </td>

                    <td>
                      {booking.guests}
                    </td>

                    <td>

                      <span
                        className={`status ${booking.status.toLowerCase()}`}
                      >
                        {booking.status}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </section>

      </main>

    </div>
  );
}

export default Dashboard;