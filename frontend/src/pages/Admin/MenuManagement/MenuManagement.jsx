import { useState } from "react";
import { Link } from "react-router-dom";
import "./MenuManagement.css";

function MenuManagement() {
  // ================= MENU DATA =================

  const [items, setItems] = useState([
    {
      id: 1,
      name: "Pure Coffee",
      category: "Coffee",
      price: 149,
      image: "/images/coffee.png",
      status: "Available",
    },
    {
      id: 2,
      name: "Black Coffee",
      category: "Coffee",
      price: 129,
      image: "/images/darkcoffee.png",
      status: "Available",
    },
    {
      id: 3,
      name: "Cheese Burger",
      category: "Burger",
      price: 199,
      image: "/images/buger.png",
      status: "Available",
    },
    {
      id: 4,
      name: "Chocolate Cake",
      category: "Dessert",
      price: 249,
      image: "/images/cake.png",
      status: "Available",
    },
    {
      id: 5,
      name: "Farmhouse Pizza",
      category: "Pizza",
      price: 349,
      image: "/images/pizza.png",
      status: "Unavailable",
    },
    {
      id: 6,
      name: "Burger + Tea",
      category: "Drinks",
      price: 179,
      image: "/images/coffe+tea.png",
      status: "Available",
    },
  ]);

  // ================= STATES =================

  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    category: "Coffee",
    price: "",
    image: "",
    status: "Available",
  });

  // ================= FILTER =================

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  // ================= INPUT CHANGE =================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });
  };

  // ================= ADD / UPDATE =================

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter food name");
      return;
    }

    if (!form.price) {
      alert("Please enter price");
      return;
    }

    // UPDATE
    if (editingId !== null) {
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: form.name,
                category: form.category,
                price: Number(form.price),
                image:
                  form.image.trim() ||
                  "/images/coffee.png",
                status: form.status,
              }
            : item
        )
      );

      alert("✅ Menu item updated successfully!");

      resetForm();

      return;
    }

    // ADD
    const newItem = {
      id: Date.now(),
      name: form.name,
      category: form.category,
      price: Number(form.price),
      image:
        form.image.trim() ||
        "/images/coffee.png",
      status: form.status,
    };

    setItems((prevItems) => [
      ...prevItems,
      newItem,
    ]);

    alert("✅ Menu item added successfully!");

    resetForm();
  };

  // ================= EDIT =================

  const handleEdit = (item) => {
    setEditingId(item.id);

    setForm({
      name: item.name,
      category: item.category,
      price: item.price,
      image: item.image,
      status: item.status,
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ================= DELETE =================

  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this menu item?"
    );

    if (!confirmDelete) {
      return;
    }

    setItems((prevItems) =>
      prevItems.filter((item) => item.id !== id)
    );

    alert("🗑️ Menu item deleted successfully!");
  };

  // ================= STATUS =================

  const toggleStatus = (id) => {
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === "Available"
                  ? "Unavailable"
                  : "Available",
            }
          : item
      )
    );
  };

  // ================= RESET FORM =================

  const resetForm = () => {
    setForm({
      name: "",
      category: "Coffee",
      price: "",
      image: "",
      status: "Available",
    });

    setEditingId(null);

    setShowForm(false);
  };

  // ================= OPEN ADD FORM =================

  const openAddForm = () => {
    setEditingId(null);

    setForm({
      name: "",
      category: "Coffee",
      price: "",
      image: "",
      status: "Available",
    });

    setShowForm(true);
  };

  // ================= JSX =================

  return (
    <div className="menu-management">

      {/* =====================================
          SIDEBAR
      ====================================== */}

      <aside className="menu-sidebar">

        {/* LOGO */}

        <div className="menu-logo">

          <img
            src="/logo.png"
            alt="Musafir Cafe"
          />

          <h2>Musafir Cafe</h2>

        </div>

        {/* NAVIGATION */}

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

          <Link
            to="/admin/menu"
            className="active"
          >
            🍔 Menu
          </Link>

          <Link to="/admin/users">
            👥 Users
          </Link>

          <Link to="/admin/messages">
            💬 Messages
          </Link>

        </nav>

        {/* LOGOUT */}

        <Link
          to="/"
          className="menu-logout"
        >
          🚪 Logout
        </Link>

      </aside>

      {/* =====================================
          MAIN CONTENT
      ====================================== */}

      <main className="menu-main">

        {/* HEADER */}

        <div className="menu-header">

          <div>

            <h1>Menu Management</h1>

            <p>
              Manage your cafe food and drinks
            </p>

          </div>

          <button
            type="button"
            className="add-item-btn"
            onClick={openAddForm}
          >
            + Add Menu Item
          </button>

        </div>

        {/* =====================================
            ADD / EDIT FORM
        ====================================== */}

        {showForm && (

          <div className="menu-form-card">

            <div className="form-title">

              <h2>
                {editingId !== null
                  ? "Edit Menu Item"
                  : "Add Menu Item"}
              </h2>

              <button
                type="button"
                className="close-form"
                onClick={resetForm}
              >
                ✕
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-grid">

                {/* FOOD NAME */}

                <div className="form-group">

                  <label>
                    Food Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter food name"
                    value={form.name}
                    onChange={handleChange}
                  />

                </div>

                {/* CATEGORY */}

                <div className="form-group">

                  <label>
                    Category
                  </label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >

                    <option value="Coffee">
                      Coffee
                    </option>

                    <option value="Burger">
                      Burger
                    </option>

                    <option value="Pizza">
                      Pizza
                    </option>

                    <option value="Dessert">
                      Dessert
                    </option>

                    <option value="Drinks">
                      Drinks
                    </option>

                  </select>

                </div>

                {/* PRICE */}

                <div className="form-group">

                  <label>
                    Price
                  </label>

                  <input
                    type="number"
                    name="price"
                    min="1"
                    placeholder="Enter price"
                    value={form.price}
                    onChange={handleChange}
                  />

                </div>

                {/* IMAGE */}

                <div className="form-group">

                  <label>
                    Image Path
                  </label>

                  <input
                    type="text"
                    name="image"
                    placeholder="/images/coffee.png"
                    value={form.image}
                    onChange={handleChange}
                  />

                </div>

                {/* STATUS */}

                <div className="form-group">

                  <label>
                    Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >

                    <option value="Available">
                      Available
                    </option>

                    <option value="Unavailable">
                      Unavailable
                    </option>

                  </select>

                </div>

              </div>

              {/* FORM BUTTONS */}

              <div className="form-buttons">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                >
                  {editingId !== null
                    ? "Update Item"
                    : "Add Item"}
                </button>

              </div>

            </form>

          </div>

        )}

        {/* =====================================
            SEARCH
        ====================================== */}

        <div className="menu-tools">

          <input
            type="text"
            placeholder="🔍 Search menu item..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <div className="menu-count">

            Total Items:

            <strong>
              {items.length}
            </strong>

          </div>

        </div>

        {/* =====================================
            MENU CARDS
        ====================================== */}

        <div className="admin-menu-grid">

          {filteredItems.length === 0 ? (

            <div className="no-menu">

              <h2>
                No Menu Items Found
              </h2>

              <p>
                Try searching for another item.
              </p>

            </div>

          ) : (

            filteredItems.map((item) => (

              <div
                className="admin-menu-card"
                key={item.id}
              >

                {/* IMAGE */}

                <div className="image-wrapper">

                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src =
                        "/images/coffee.png";
                    }}
                  />

                  {/* STATUS */}

                  <span
                    className={`status-badge ${
                      item.status ===
                      "Available"
                        ? "available"
                        : "unavailable"
                    }`}
                  >
                    {item.status}
                  </span>

                </div>

                {/* CONTENT */}

                <div className="card-content">

                  <h2>
                    {item.name}
                  </h2>

                  <p className="category">
                    {item.category}
                  </p>

                  <div className="card-bottom">

                    <span className="price">
                      ₹{item.price}
                    </span>

                  </div>

                  {/* ACTIONS */}

                  <div className="card-actions">

                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() =>
                        handleEdit(item)
                      }
                    >
                      ✏ Edit
                    </button>

                    <button
                      type="button"
                      className="status-btn"
                      onClick={() =>
                        toggleStatus(item.id)
                      }
                    >
                      {item.status ===
                      "Available"
                        ? "Disable"
                        : "Enable"}
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() =>
                        handleDelete(item.id)
                      }
                    >
                      🗑 Delete
                    </button>

                  </div>

                </div>

              </div>

            ))

          )}

        </div>

      </main>

    </div>
  );
}

export default MenuManagement;