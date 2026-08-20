import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import Menu from "./components/Menu/Menu";

import Login from "./pages/Login/Login";
import Signup from "./pages/Signup/Signup";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact/Contact";
import MenuPage from "./pages/Menu/Menu";
import Booking from "./pages/Booking/Booking";
import Order from "./pages/Order/Order";

// Admin
import AdminLogin from "./pages/Admin/AdminLogin/AdminLogin";
import AdminDashboard from "./pages/Admin/AdminDashboard/AdminDashboard";
import Orders from "./pages/Admin/Orders/Orders";
import Bookings from "./pages/Admin/Bookings/Bookings";
import MenuManagement from "./pages/Admin/MenuManagement/MenuManagement";
import Messages from "./pages/Admin/Messages/Messages";
import Users from "./pages/Admin/Users/Users";

// User
import UserDashboard from "./pages/User/UserDashboard/UserDashboard";

import Payment from "./pages/Payment/Payment";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import ResetPassword from "./pages/ForgotPassword/ResetPassword";
function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Menu />
    </>
  );
}


function App() {
  return (
    <Routes>

      {/* ================= USER WEBSITE ================= */}

      <Route path="/" element={<Home />} />

      <Route path="/menu" element={<MenuPage />} />

      <Route path="/gallery" element={<Gallery />} />

      <Route path="/booking" element={<Booking />} />

      <Route path="/contact" element={<Contact />} />

      <Route path="/login" element={<Login />} />

      <Route path="/signup" element={<Signup />} />

      <Route path="/order" element={<Order />} />


      {/* ================= USER DASHBOARD ================= */}

      <Route
        path="/user/dashboard"
        element={<UserDashboard />}
      />


      {/* ================= ADMIN ================= */}

      {/* Admin Login */}
      <Route
        path="/admin"
        element={<AdminLogin />}
      />

      {/* Admin Dashboard */}
      <Route
        path="/admin/dashboard"
        element={<AdminDashboard />}
      />

      {/* Admin Orders */}
      <Route
        path="/admin/orders"
        element={<Orders />}
      />

      {/* Admin Bookings */}
      <Route
        path="/admin/bookings"
        element={<Bookings />}
      />

      {/* Admin Menu Management */}
      <Route
        path="/admin/menu"
        element={<MenuManagement />}
      />

      {/* Admin Users */}
      <Route
        path="/admin/users"
        element={<Users />}
      />

      {/* Admin Messages */}
      <Route
        path="/admin/messages"
        element={<Messages />}
      />
<Route
  path="/payment"
  element={<Payment />}
/>
<Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>
<Route
  path="/reset-password"
  element={<ResetPassword />}
/>
    </Routes>
  );
}


export default App;