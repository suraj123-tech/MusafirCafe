import "./Hero.css";
import { Link } from "react-router-dom";

function Hero() {
  return (
    <section className="hero-section">

      {/* Background Video */}
      <video
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
      >
        <source
          src="/videos/hero1.mp4"
          type="video/mp4"
        />

        Your browser does not support the video tag.
      </video>

      {/* Dark Overlay */}
      <div className="overlay"></div>

      {/* Hero Content */}
      <div className="hero-content">

        <h1>Welcome To</h1>

        <h2>Musafir Cafe</h2>

        <p>
          Coffee • Pizza • Burger • Dessert • Mocktail
        </p>

        {/* Buttons */}
        <div className="hero-buttons">

          <Link
            to="/menu"
            className="hero-btn primary-btn"
          >
            Order Now
          </Link>

          <Link
            to="/gallery"
            className="hero-btn secondary-btn"
          >
            View Gallery
          </Link>

        </div>

      </div>

    </section>
  );
}

export default Hero;