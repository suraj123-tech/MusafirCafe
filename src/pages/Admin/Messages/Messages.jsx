import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Messages.css";

function Messages() {

  const [messages, setMessages] = useState([]);

  const [search, setSearch] = useState("");

  const [selectedMessage, setSelectedMessage] =
    useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =====================================================
  // LOAD MESSAGES FROM BACKEND
  // =====================================================

  const fetchMessages = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await fetch(
        "http://127.0.0.1:8000/api/admin/messages"
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          data.detail ||
          "Messages load nahi ho sake"
        );

      }

      setMessages(
        (data.messages || []).map((message) => ({
          ...message,

          // Backend: unread/read
          // Frontend display: Unread/Read
          status:
            message.status?.toLowerCase() === "read"
              ? "Read"
              : "Unread",

          // Backend created_at
          date: message.created_at || ""
        }))
      );

    } catch (error) {

      console.error(
        "MESSAGES LOAD ERROR:",
        error
      );

      setError(
        error.message ||
        "Messages load nahi ho sake"
      );

    } finally {

      setLoading(false);

    }
  };


  // =====================================================
  // LOAD WHEN PAGE OPENS
  // =====================================================

  useEffect(() => {

    fetchMessages();

  }, []);


  // =====================================================
  // SEARCH
  // =====================================================

  const filteredMessages = messages.filter(
    (message) => {

      const searchText =
        search.toLowerCase().trim();

      return (
        message.name
          ?.toLowerCase()
          .includes(searchText) ||

        message.email
          ?.toLowerCase()
          .includes(searchText) ||

        message.subject
          ?.toLowerCase()
          .includes(searchText) ||

        message.message
          ?.toLowerCase()
          .includes(searchText)
      );

    }
  );


  // =====================================================
  // DELETE MESSAGE
  // =====================================================

  const deleteMessage = async (id) => {

    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this message?"
      );

    if (!confirmDelete) {
      return;
    }

    /*
      NOTE:
      Tumhare current backend me DELETE /messages/{id}
      endpoint abhi nahi hai.

      Isliye filhaal frontend list se remove kar rahe hain.
      Database se permanently delete karne ke liye
      backend DELETE endpoint bhi banana padega.
    */

    setMessages((prev) =>
      prev.filter(
        (message) => message.id !== id
      )
    );

    setSelectedMessage(null);

    alert(
      "🗑️ Message removed from the list."
    );
  };


  // =====================================================
  // READ / UNREAD
  // =====================================================

  const toggleStatus = async (id) => {

    /*
      Current backend me status update API nahi hai.

      Filhaal UI me status change hoga.
    */

    setMessages((prev) =>
      prev.map((message) =>
        message.id === id
          ? {
              ...message,

              status:
                message.status === "Read"
                  ? "Unread"
                  : "Read"
            }
          : message
      )
    );

  };


  // =====================================================
  // OPEN MESSAGE
  // =====================================================

  const openMessage = (message) => {

    const updatedMessage = {
      ...message,
      status: "Read"
    };

    setSelectedMessage(
      updatedMessage
    );

    setMessages((prev) =>
      prev.map((item) =>
        item.id === message.id
          ? {
              ...item,
              status: "Read"
            }
          : item
      )
    );

  };


  // =====================================================
  // CLOSE MESSAGE
  // =====================================================

  const closeMessage = () => {

    setSelectedMessage(null);

  };


  // =====================================================
  // DATE FORMAT
  // =====================================================

  const formatDate = (dateString) => {

    if (!dateString) {
      return "-";
    }

    const date =
      new Date(
        dateString
      );

    if (isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }
    );

  };


  return (

    <div className="messages-page">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="messages-sidebar">

        <div className="messages-logo">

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

          <Link to="/admin/users">
            👥 Users
          </Link>

          <Link
            to="/admin/messages"
            className="active"
          >
            💬 Messages
          </Link>

        </nav>


        <Link
          to="/"
          className="messages-logout"
        >
          🚪 Logout
        </Link>

      </aside>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="messages-main">

        {/* HEADER */}

        <div className="messages-header">

          <div>

            <h1>
              Messages
            </h1>

            <p>
              Manage customer messages and enquiries
            </p>

          </div>


          <button
            type="button"
            className="refresh-btn"
            onClick={fetchMessages}
          >
            🔄 Refresh
          </button>

        </div>


        {/* =================================================
            STATISTICS
        ================================================= */}

        <div className="message-stats">

          {/* TOTAL */}

          <div className="message-stat-card">

            <div className="stat-icon">
              💬
            </div>

            <div>

              <h3>
                Total Messages
              </h3>

              <strong>
                {messages.length}
              </strong>

            </div>

          </div>


          {/* UNREAD */}

          <div className="message-stat-card">

            <div className="stat-icon unread-icon">
              📩
            </div>

            <div>

              <h3>
                Unread
              </h3>

              <strong>
                {
                  messages.filter(
                    (item) =>
                      item.status === "Unread"
                  ).length
                }
              </strong>

            </div>

          </div>


          {/* READ */}

          <div className="message-stat-card">

            <div className="stat-icon read-icon">
              ✅
            </div>

            <div>

              <h3>
                Read
              </h3>

              <strong>
                {
                  messages.filter(
                    (item) =>
                      item.status === "Read"
                  ).length
                }
              </strong>

            </div>

          </div>

        </div>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (

          <div className="messages-error">

            ❌ {error}

            <button
              type="button"
              onClick={fetchMessages}
            >
              Try Again
            </button>

          </div>

        )}


        {/* =================================================
            SEARCH
        ================================================= */}

        <div className="messages-tools">

          <input
            type="text"
            placeholder="🔍 Search messages..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <span>
            {filteredMessages.length} Messages
          </span>

        </div>


        {/* =================================================
            LOADING
        ================================================= */}

        {loading ? (

          <div className="messages-loading">

            <div>
              ⏳
            </div>

            <h2>
              Loading Messages...
            </h2>

            <p>
              Backend se messages load ho rahe hain.
            </p>

          </div>

        ) : filteredMessages.length === 0 ? (

          /* =================================================
             NO MESSAGES
          ================================================= */

          <div className="no-messages">

            <div>
              💬
            </div>

            <h2>
              No Messages Found
            </h2>

            <p>
              Contact page se koi message send hone
              ke baad yahan दिखाई देगा.
            </p>

          </div>

        ) : (

          /* =================================================
             MESSAGE LIST
          ================================================= */

          <div className="messages-list">

            {filteredMessages.map(
              (message) => (

                <div
                  className={`message-card ${
                    message.status === "Unread"
                      ? "unread-card"
                      : ""
                  }`}
                  key={message.id}
                >

                  {/* =========================================
                      LEFT - USER
                  ========================================= */}

                  <div className="message-user">

                    <div className="user-avatar">

                      {message.name
                        ?.charAt(0)
                        .toUpperCase()}

                    </div>


                    <div className="message-user-details">

                      <h2>
                        {message.name}
                      </h2>

                      <p>
                        {message.email}
                      </p>

                    </div>

                  </div>


                  {/* =========================================
                      CENTER - MESSAGE
                  ========================================= */}

                  <div className="message-content">

                    <div className="message-subject">

                      <h3>
                        {message.subject ||
                          "No Subject"}
                      </h3>


                      <span
                        className={
                          message.status === "Unread"
                            ? "unread-badge"
                            : "read-badge"
                        }
                      >
                        {message.status}
                      </span>

                    </div>


                    <p>
                      {message.message}
                    </p>


                    <small>
                      📅{" "}
                      {formatDate(
                        message.date
                      )}
                    </small>

                  </div>


                  {/* =========================================
                      ACTIONS
                  ========================================= */}

                  <div className="message-actions">

                    <button
                      type="button"
                      className="view-btn"
                      onClick={() =>
                        openMessage(message)
                      }
                    >
                      👁 View
                    </button>


                    <button
                      type="button"
                      className="status-message-btn"
                      onClick={() =>
                        toggleStatus(
                          message.id
                        )
                      }
                    >
                      {message.status === "Read"
                        ? "📩 Unread"
                        : "✅ Read"}
                    </button>


                    <button
                      type="button"
                      className="message-delete-btn"
                      onClick={() =>
                        deleteMessage(
                          message.id
                        )
                      }
                    >
                      🗑 Delete
                    </button>

                  </div>

                </div>

              )
            )}

          </div>

        )}


      </main>


      {/* =================================================
          MESSAGE MODAL
      ================================================= */}

      {selectedMessage && (

        <div
          className="message-modal-overlay"
          onClick={closeMessage}
        >

          <div
            className="message-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* HEADER */}

            <div className="modal-header">

              <div>

                <h2>
                  {selectedMessage.subject ||
                    "No Subject"}
                </h2>

                <p>
                  Message Details
                </p>

              </div>


              <button
                type="button"
                onClick={closeMessage}
              >
                ✕
              </button>

            </div>


            {/* USER */}

            <div className="modal-user">

              <div className="modal-avatar">

                {selectedMessage.name
                  ?.charAt(0)
                  .toUpperCase()}

              </div>


              <div>

                <h3>
                  {selectedMessage.name}
                </h3>

                <p>
                  {selectedMessage.email}
                </p>

              </div>

            </div>


            {/* MESSAGE */}

            <div className="modal-message">

              <h3>
                Message
              </h3>

              <p>
                {selectedMessage.message}
              </p>

            </div>


            {/* DATE */}

            <div className="modal-date">

              📅{" "}
              {formatDate(
                selectedMessage.date
              )}

            </div>


            {/* BUTTONS */}

            <div className="modal-actions">

              <button
                type="button"
                className="modal-delete"
                onClick={() =>
                  deleteMessage(
                    selectedMessage.id
                  )
                }
              >
                🗑 Delete
              </button>


              <button
                type="button"
                className="modal-close"
                onClick={closeMessage}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  );
}

export default Messages;