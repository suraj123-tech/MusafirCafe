import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <header className="navbar">
      <div className="logo">
        <img src="/public/logo.png" alt="Musafir Cafe" />
        <h2>Musafir Cafe</h2>
      </div>

      <nav>
        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/menu">Menu</Link></li>
          <li><Link to="/gallery">Gallery</Link></li>
          <li><Link to="/booking">Booking</Link></li>
          <li><Link to="/contact">Contact</Link></li>
          <li>
     <li>
            <Link to="/admin" className="admin-link">
              Admin
            </Link>
          </li>
</li>
        </ul>
      </nav>

     <div className="buttons">

  <Link to="/login">
    <button className="login">
      Login
    </button>
  </Link>

  <Link to="/signup">
    <button className="signup">
      Sign Up
    </button>
  </Link>

</div>
    </header>
  );
}

export default Navbar;