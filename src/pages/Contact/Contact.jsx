import { useState } from "react";
import "./Contact.css";

import Navbar from "../../components/Navbar/Navbar";

import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFacebook,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa";

function Contact() {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // =====================================================
  // HANDLE INPUT
  // =====================================================

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Remove old messages while typing
    setSuccess("");
    setError("");
  };


  // =====================================================
  // SEND MESSAGE
  // =====================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    setSuccess("");
    setError("");

    // ---------------------------------------------------
    // BASIC VALIDATION
    // ---------------------------------------------------

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {

      setError("Please fill all fields.");

      return;
    }

    setLoading(true);

    try {

      const response = await fetch(
        "http://127.0.0.1:8000/api/admin/messages",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            subject: formData.subject.trim(),
            message: formData.message.trim(),
          }),
        }
      );

      const data = await response.json();

      // -------------------------------------------------
      // BACKEND ERROR
      // -------------------------------------------------

      if (!response.ok) {

        throw new Error(
          data.detail ||
          "Message could not be sent."
        );
      }

      // -------------------------------------------------
      // SUCCESS
      // -------------------------------------------------

      setSuccess(
        data.message ||
        "Message sent successfully!"
      );

      // -------------------------------------------------
      // CLEAR FORM
      // -------------------------------------------------

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });

    } catch (err) {

      console.error(
        "CONTACT MESSAGE ERROR:",
        err
      );

      setError(
        err.message ||
        "Something went wrong. Please try again."
      );

    } finally {

      setLoading(false);
    }
  };


  return (
    <>

      {/* =================================================
          NAVBAR
      ================================================= */}

      <Navbar />


      {/* =================================================
          CONTACT HERO
      ================================================= */}

      <section className="contact-hero">

        <h1>
          Contact Musafir Cafe
        </h1>

        <p>
          We would love to hear from you.
        </p>

      </section>


      {/* =================================================
          CONTACT CONTAINER
      ================================================= */}

      <section className="contact-container">


        {/* =================================================
            CONTACT INFORMATION
        ================================================= */}

        <div className="contact-info">

          <h2>
            Get In Touch
          </h2>


          {/* ADDRESS */}

          <div className="info-box">

            <FaMapMarkerAlt />

            <span>
              Musafir Cafe, Sonebhadra,
              Uttar Pradesh
            </span>

          </div>


          {/* PHONE */}

          <div className="info-box">

            <FaPhoneAlt />

            <span>
              +91 6393594292
            </span>

          </div>


          {/* EMAIL */}

          <div className="info-box">

            <FaEnvelope />

            <span>
              contact@musafircafe.com
            </span>

          </div>


          {/* SOCIAL MEDIA */}

          <div className="social-icons">

            <FaFacebook />

            <FaInstagram />

            <FaYoutube />

          </div>

        </div>


        {/* =================================================
            CONTACT FORM
        ================================================= */}

        <div className="contact-form">

          <h2>
            Send Message
          </h2>


          {/* SUCCESS MESSAGE */}

          {success && (
            <div className="contact-success">
              ✅ {success}
            </div>
          )}


          {/* ERROR MESSAGE */}

          {error && (
            <div className="contact-error">
              ❌ {error}
            </div>
          )}


          <form onSubmit={handleSubmit}>


            {/* NAME */}

            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
            />


            {/* EMAIL */}

            <input
              type="email"
              name="email"
              placeholder="Your Email"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />


            {/* SUBJECT */}

            <input
              type="text"
              name="subject"
              placeholder="Subject"
              value={formData.subject}
              onChange={handleChange}
              disabled={loading}
            />


            {/* MESSAGE */}

            <textarea
              name="message"
              rows="6"
              placeholder="Write your message..."
              value={formData.message}
              onChange={handleChange}
              disabled={loading}
            ></textarea>


            {/* SEND BUTTON */}

            <button
              type="submit"
              disabled={loading}
            >

              {loading
                ? "Sending..."
                : "Send Message"
              }

            </button>

          </form>

        </div>

      </section>


      {/* =================================================
          GOOGLE MAP
      ================================================= */}

      <section className="map">

        <iframe
          src="https://www.google.com/maps?q=sonebhadra&output=embed"
          title="Musafir Cafe Location"
          loading="lazy"
          allowFullScreen
        ></iframe>

      </section>

    </>
  );
}

export default Contact;