import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Bookings.css";

const API_URL = "http://127.0.0.1:8000";

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // =====================================================
  // GET ALL BOOKINGS
  // =====================================================

  const fetchBookings = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/bookings/`
      );

      const data = await response.json();

      console.log("ADMIN BOOKINGS RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to load bookings"
        );
      }

      setBookings(
        Array.isArray(data.bookings)
          ? data.bookings
          : []
      );

    } catch (error) {
      console.error(
        "GET BOOKINGS ERROR:",
        error
      );

      setBookings([]);

      alert(
        error.message ||
          "Unable to load bookings"
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD BOOKINGS
  // =====================================================

  useEffect(() => {
    fetchBookings();
  }, []);

  // =====================================================
  // UPDATE BOOKING STATUS
  // =====================================================

  const changeStatus = async (
    bookingId,
    newStatus
  ) => {
    try {
      setUpdatingId(bookingId);

      const response = await fetch(
        `${API_URL}/api/bookings/${bookingId}/status?status=${encodeURIComponent(
          newStatus
        )}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      console.log(
        "BOOKING STATUS RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data.detail ||
            "Failed to update booking status"
        );
      }

      // -----------------------------------------------
      // UPDATE UI IMMEDIATELY
      // -----------------------------------------------

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                status: newStatus,
              }
            : booking
        )
      );

    } catch (error) {
      console.error(
        "BOOKING STATUS ERROR:",
        error
      );

      alert(
        error.message ||
          "Unable to update booking status"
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
  // STATUS TEXT
  // =====================================================

  const getStatusText = (status) => {
    const value = String(
      status || "pending"
    );

    return value
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      );
  };

  // =====================================================
  // REFRESH
  // =====================================================

  const handleRefresh = () => {
    fetchBookings();
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) {
      return "Not available";
    }

    const value = String(date);

    // YYYY-MM-DD
    const parts = value.split("-");

    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }

    return value;
  };

  // =====================================================
  // FORMAT TIME
  // =====================================================

  const formatTime = (time) => {
    if (!time) {
      return "Not available";
    }

    return String(time);
  };

  // =====================================================
  // RETURN
  // =====================================================

  return (
    <div className="bookings-page">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="bookings-sidebar">

        <div className="bookings-logo">

          <img
            src="/logo.png"
            alt="Musafir Cafe"
          />

          <h2>
            Musafir Cafe
          </h2>

        </div>

        <nav className="bookings-nav">

          <Link to="/admin/dashboard">
            📊 Dashboard
          </Link>

          <Link to="/admin/orders">
            🛒 Orders
          </Link>

          <Link
            to="/admin/bookings"
            className="active"
          >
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
          className="bookings-logout"
        >
          🚪 Logout
        </Link>

      </aside>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="bookings-main">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="bookings-header">

          <div className="bookings-title">

            <h1>
              Bookings
            </h1>

            <p>
              Manage customer table reservations
            </p>

          </div>


          <div className="bookings-header-actions">

            <button
              type="button"
              className="refresh-bookings-btn"
              onClick={handleRefresh}
              disabled={loading}
            >
              {loading
                ? "⏳ Loading..."
                : "🔄 Refresh"}
            </button>

            <div className="booking-count">

              <span>
                Total Bookings
              </span>

              <strong>
                {bookings.length}
              </strong>

            </div>

          </div>

        </div>


        {/* =================================================
            TABLE
        ================================================= */}

        <section className="bookings-section">

          <div className="bookings-table-container">

            <table className="bookings-table">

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
                    Email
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
                    Special Request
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
                      colSpan="10"
                      className="no-bookings"
                    >

                      <div className="no-bookings-icon">
                        ⏳
                      </div>

                      <h3>
                        Loading Bookings...
                      </h3>

                    </td>

                  </tr>

                ) : bookings.length === 0 ? (

                  /* =================================================
                     NO BOOKINGS
                  ================================================= */

                  <tr>

                    <td
                      colSpan="10"
                      className="no-bookings"
                    >

                      <div className="no-bookings-icon">
                        📅
                      </div>

                      <h3>
                        No Bookings Found
                      </h3>

                      <p>
                        अभी तक कोई table booking नहीं आई है।
                      </p>

                    </td>

                  </tr>

                ) : (

                  /* =================================================
                     BOOKINGS
                  ================================================= */

                  bookings.map((booking) => (

                    <tr
                      key={booking.id}
                    >

                      {/* BOOKING ID */}

                      <td className="booking-id">

                        <strong>
                          #
                          {booking.booking_number ||
                            `BK${String(
                              booking.id
                            ).padStart(
                              3,
                              "0"
                            )}`}
                        </strong>

                      </td>


                      {/* CUSTOMER */}

                      <td className="booking-customer">

                        <strong>
                          {booking.name ||
                            booking.user_name ||
                            "Unknown"}
                        </strong>

                      </td>


                      {/* PHONE */}

                      <td className="booking-phone">

                        {booking.phone ||
                          booking.user_phone ||
                          "Not available"}

                      </td>


                      {/* EMAIL */}

                      <td className="booking-email">

                        {booking.email ||
                          booking.user_email ||
                          "Not available"}

                      </td>


                      {/* DATE */}

                      <td className="booking-date">

                        {formatDate(
                          booking.booking_date ||
                          booking.date
                        )}

                      </td>


                      {/* TIME */}

                      <td className="booking-time">

                        {formatTime(
                          booking.booking_time ||
                          booking.time
                        )}

                      </td>


                      {/* GUESTS */}

                      <td className="booking-guests">

                        {booking.guests || 1}

                      </td>


                      {/* SPECIAL REQUEST */}

                      <td className="booking-message">

                        {booking.message &&
                        String(
                          booking.message
                        ).trim()
                          ? booking.message
                          : "No request"}

                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={`booking-status ${getStatusClass(
                            booking.status
                          )}`}
                        >

                          {getStatusText(
                            booking.status
                          )}

                        </span>

                      </td>


                      {/* ACTION */}

                      <td>

                        <select
                          className="booking-status-select"

                          value={
                            booking.status ||
                            "pending"
                          }

                          disabled={
                            updatingId ===
                            booking.id
                          }

                          onChange={(event) =>
                            changeStatus(
                              booking.id,
                              event.target.value
                            )
                          }
                        >

                          <option value="pending">
                            Pending
                          </option>

                          <option value="confirmed">
                            Confirmed
                          </option>

                          <option value="completed">
                            Completed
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

export default Bookings;