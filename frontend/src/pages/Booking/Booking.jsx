import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Booking.css";
import Navbar from "../../components/Navbar/Navbar";

function Booking() {
  const navigate = useNavigate();

  const [booking, setBooking] = useState({
    name: "",
    phone: "",
    email: "",
    date: "",
    time: "",
    guests: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  // =========================================================
  // HANDLE INPUT CHANGE
  // =========================================================

  const handleChange = (e) => {
    setBooking({
      ...booking,
      [e.target.name]: e.target.value,
    });
  };

  // =========================================================
  // SUBMIT BOOKING
  // =========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    // =======================================================
    // BASIC VALIDATION
    // =======================================================

    if (!booking.name.trim()) {
      alert("Please enter your name.");
      return;
    }

    const cleanPhone = booking.phone.replace(/\D/g, "");

    if (cleanPhone.length !== 10) {
      alert("Please enter a valid 10 digit mobile number.");
      return;
    }

    if (!booking.email.trim()) {
      alert("Please enter your email.");
      return;
    }

    if (!booking.date) {
      alert("Please select booking date.");
      return;
    }

    if (!booking.time) {
      alert("Please select booking time.");
      return;
    }

    if (!booking.guests || Number(booking.guests) <= 0) {
      alert("Please enter number of guests.");
      return;
    }

    setLoading(true);

    try {
      // =====================================================
      // DATA FOR BACKEND
      // =====================================================

      const bookingData = {
        name: booking.name.trim(),
        phone: cleanPhone,
        email: booking.email.trim(),
        date: booking.date,
        time: booking.time,
        guests: Number(booking.guests),
        message: booking.message.trim(),
      };

      console.log(
        "BOOKING DATA SENT TO BACKEND:",
        bookingData
      );

      // =====================================================
      // SEND TO FASTAPI
      // =====================================================

      const response = await fetch(
        "http://127.0.0.1:8000/api/bookings/",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(bookingData),
        }
      );

      // =====================================================
      // READ RESPONSE
      // =====================================================

      const data = await response.json();

      console.log(
        "BOOKING API RESPONSE:",
        data
      );

      // =====================================================
      // BACKEND ERROR
      // =====================================================

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.message ||
            "Booking failed."
        );
      }

      // =====================================================
      // CHECK SUCCESS
      // =====================================================

      if (!data.success) {
        throw new Error(
          data.message ||
            "Booking failed."
        );
      }

      // =====================================================
      // GET BOOKING ID
      // =====================================================

      const bookingId =
        data.booking?.booking_number ||
        data.booking?.booking_id ||
        data.booking?.id ||
        "Created";

      // =====================================================
      // SUCCESS MESSAGE
      // =====================================================

      alert(
        `✅ Table Booked Successfully!\n\nBooking ID: ${bookingId}`
      );

      // =====================================================
      // CLEAR FORM
      // =====================================================

      setBooking({
        name: "",
        phone: "",
        email: "",
        date: "",
        time: "",
        guests: "",
        message: "",
      });

      // =====================================================
      // REDIRECT USER TO USER DASHBOARD
      // =====================================================

      navigate("/user/dashboard");

    } catch (error) {
      console.error(
        "BOOKING ERROR:",
        error
      );

      alert(
        "❌ Booking nahi ho saki.\n\n" +
          error.message
      );

    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // RETURN
  // =========================================================

  return (
    <div className="booking-page">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <Navbar />

      {/* =====================================================
          BOOKING CARD
      ===================================================== */}

      <div className="booking-card">

        <h1>
          Reserve Your Table
        </h1>

        <p>
          Book your favorite seat at Musafir Cafe
        </p>

        {/* ===================================================
            FORM
        =================================================== */}

        <form onSubmit={handleSubmit}>

          {/* =================================================
              NAME
          ================================================= */}

          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={booking.name}
            onChange={handleChange}
            required
            disabled={loading}
          />

          {/* =================================================
              PHONE
          ================================================= */}

          <input
            type="tel"
            name="phone"
            placeholder="Mobile Number"
            value={booking.phone}
            onChange={handleChange}
            maxLength={10}
            required
            disabled={loading}
          />

          {/* =================================================
              EMAIL
          ================================================= */}

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={booking.email}
            onChange={handleChange}
            required
            disabled={loading}
          />

          {/* =================================================
              DATE + TIME
          ================================================= */}

          <div className="row">

            <input
              type="date"
              name="date"
              value={booking.date}
              onChange={handleChange}
              required
              disabled={loading}
            />

            <input
              type="time"
              name="time"
              value={booking.time}
              onChange={handleChange}
              required
              disabled={loading}
            />

          </div>

          {/* =================================================
              GUESTS
          ================================================= */}

          <input
            type="number"
            name="guests"
            placeholder="Number of Guests"
            value={booking.guests}
            onChange={handleChange}
            min="1"
            max="20"
            required
            disabled={loading}
          />

          {/* =================================================
              SPECIAL REQUEST
          ================================================= */}

          <textarea
            rows="4"
            name="message"
            placeholder="Special Request"
            value={booking.message}
            onChange={handleChange}
            disabled={loading}
          />

          {/* =================================================
              SUBMIT BUTTON
          ================================================= */}

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "⏳ Booking..."
              : "Book Table"}
          </button>

        </form>

      </div>

    </div>
  );
}

export default Booking;