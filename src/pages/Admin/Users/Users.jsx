import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Users.css";

const API_URL = "http://127.0.0.1:8000/api/admin";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // LOAD USERS FROM BACKEND
  // =====================================================

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/users`
      );

      const data = await response.json();

      console.log("ADMIN USERS RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.detail || "Users load nahi ho rahe hain."
        );
      }

      // Backend response:
      // {
      //   success: true,
      //   total_users: 4,
      //   users: [...]
      // }

      setUsers(data.users || []);

    } catch (error) {
      console.error(
        "LOAD USERS ERROR:",
        error
      );

      setError(
        error.message ||
        "Users load nahi ho rahe hain."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD USERS ON PAGE OPEN
  // =====================================================

  useEffect(() => {
    loadUsers();
  }, []);

  // =====================================================
  // SEARCH
  // =====================================================

  const filteredUsers = users.filter((user) => {
    const text = search
      .toLowerCase()
      .trim();

    return (
      user.name
        ?.toLowerCase()
        .includes(text) ||

      user.email
        ?.toLowerCase()
        .includes(text) ||

      user.phone
        ?.toLowerCase()
        .includes(text)
    );
  });

  // =====================================================
  // ACTIVE USERS
  // =====================================================

  const activeUsers = users.filter(
    (user) =>
      user.status?.toLowerCase() === "active"
  ).length;

  // =====================================================
  // INACTIVE USERS
  // =====================================================

  const inactiveUsers = users.filter(
    (user) =>
      user.status?.toLowerCase() === "inactive"
  ).length;

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (dateString) => {
    if (!dateString) {
      return "-";
    }

    const date = new Date(
      dateString.replace(" ", "T")
    );

    if (isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // =====================================================
  // TOGGLE USER STATUS
  // =====================================================

  const toggleStatus = async (user) => {
    const currentStatus =
      user.status?.toLowerCase();

    const newStatus =
      currentStatus === "active"
        ? "inactive"
        : "active";

    const action =
      newStatus === "active"
        ? "activate"
        : "disable";

    const confirmAction = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    );

    if (!confirmAction) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/users/${user.id}/status`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            status: newStatus,
          }),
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
          "User status update nahi hua."
        );
      }

      // Backend se latest data dobara load
      await loadUsers();

      alert(
        newStatus === "active"
          ? "✅ User activated successfully!"
          : "⛔ User disabled successfully!"
      );

    } catch (error) {
      console.error(
        "STATUS UPDATE ERROR:",
        error
      );

      alert(
        error.message ||
        "User status update nahi hua."
      );
    }
  };

  // =====================================================
  // DELETE USER
  // =====================================================

  const deleteUser = async (user) => {
    const confirmDelete =
      window.confirm(
        `Are you sure you want to permanently delete ${user.name}?`
      );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/users/${user.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      console.log(
        "DELETE USER RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data.detail ||
          "User delete nahi hua."
        );
      }

      // Backend se latest users
      await loadUsers();

      alert(
        "🗑️ User deleted successfully!"
      );

    } catch (error) {
      console.error(
        "DELETE USER ERROR:",
        error
      );

      alert(
        error.message ||
        "User delete nahi hua."
      );
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="users-layout">

      {/* ================= SIDEBAR ================= */}

      <aside className="users-sidebar">

        <div className="users-logo">

          <img
            src="/logo.png"
            alt="Musafir Cafe"
          />

          <h2>
            Musafir Cafe
          </h2>

        </div>

        <nav>

          <Link to="/admin/dashboard">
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

          <Link
            to="/admin/users"
            className="active"
          >
            👥 Users
          </Link>

          <Link to="/admin/messages">
            💬 Messages
          </Link>

        </nav>

        <Link
          to="/"
          className="users-logout"
        >
          🚪 Logout
        </Link>

      </aside>

      {/* ================= MAIN ================= */}

      <main className="users-main">

        {/* HEADER */}

        <div className="users-header">

          <div>

            <h1>
              Users
            </h1>

            <p>
              Manage registered cafe customers
            </p>

          </div>

        </div>

        {/* ERROR */}

        {error && (
          <div className="users-error">
            ❌ {error}
          </div>
        )}

        {/* ================= STATS ================= */}

        <div className="users-stats">

          {/* TOTAL */}

          <div className="user-stat-card">

            <div className="user-stat-icon">
              👥
            </div>

            <div>

              <h3>
                Total Users
              </h3>

              <strong>
                {users.length}
              </strong>

            </div>

          </div>

          {/* ACTIVE */}

          <div className="user-stat-card">

            <div className="user-stat-icon active-icon">
              ✅
            </div>

            <div>

              <h3>
                Active Users
              </h3>

              <strong>
                {activeUsers}
              </strong>

            </div>

          </div>

          {/* INACTIVE */}

          <div className="user-stat-card">

            <div className="user-stat-icon inactive-icon">
              ⛔
            </div>

            <div>

              <h3>
                Inactive Users
              </h3>

              <strong>
                {inactiveUsers}
              </strong>

            </div>

          </div>

        </div>

        {/* ================= SEARCH ================= */}

        <div className="users-tools">

          <input
            type="text"
            placeholder="🔍 Search users..."
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
          />

          <span>
            {filteredUsers.length} Users
          </span>

          <button
            type="button"
            onClick={loadUsers}
            className="refresh-users-btn"
          >
            🔄 Refresh
          </button>

        </div>

        {/* ================= TABLE ================= */}

        <div className="users-table-container">

          <table className="users-table">

            <thead>

              <tr>

                <th>
                  User
                </th>

                <th>
                  Email
                </th>

                <th>
                  Phone
                </th>

                <th>
                  Joined
                </th>

                <th>
                  Status
                </th>

                <th>
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {/* LOADING */}

              {loading ? (

                <tr>

                  <td
                    colSpan="6"
                    className="no-users"
                  >
                    ⏳ Loading users...
                  </td>

                </tr>

              ) : filteredUsers.length === 0 ? (

                <tr>

                  <td
                    colSpan="6"
                    className="no-users"
                  >
                    👥 No users found
                  </td>

                </tr>

              ) : (

                filteredUsers.map(
                  (user) => (

                    <tr
                      key={user.id}
                    >

                      {/* USER */}

                      <td>

                        <div className="user-info">

                          <div className="user-avatar">

                            {user.name
                              ?.charAt(0)
                              .toUpperCase()}

                          </div>

                          <strong>
                            {user.name}
                          </strong>

                        </div>

                      </td>

                      {/* EMAIL */}

                      <td>
                        {user.email}
                      </td>

                      {/* PHONE */}

                      <td>
                        {user.phone || "-"}
                      </td>

                      {/* JOINED */}

                      <td>
                        {formatDate(
                          user.created_at
                        )}
                      </td>

                      {/* STATUS */}

                      <td>

                        <span
                          className={
                            user.status
                              ?.toLowerCase() ===
                            "active"
                              ? "active-badge"
                              : "inactive-badge"
                          }
                        >
                          {user.status
                            ?.charAt(0)
                            .toUpperCase() +
                            user.status
                              ?.slice(1)}
                        </span>

                      </td>

                      {/* ACTIONS */}

                      <td>

                        <div className="user-actions">

                          <button
                            type="button"
                            className="status-user-btn"
                            onClick={() =>
                              toggleStatus(
                                user
                              )
                            }
                          >

                            {user.status
                              ?.toLowerCase() ===
                            "active"
                              ? "Disable"
                              : "Activate"}

                          </button>

                          <button
                            type="button"
                            className="delete-user-btn"
                            onClick={() =>
                              deleteUser(
                                user
                              )
                            }
                          >
                            🗑 Delete
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </main>

    </div>
  );
}

export default Users;