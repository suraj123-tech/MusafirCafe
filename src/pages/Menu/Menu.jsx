import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Menu.css";

function Menu() {
  const navigate = useNavigate();

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const menuItems = [
    {
      id: 1,
      name: "Pure Coffee",
      category: "Coffee",
      price: 149,
      rating: 4.9,
      image: "/images/coffee.png",
    },
    {
      id: 2,
      name: "Black Coffee",
      category: "Coffee",
      price: 129,
      rating: 4.8,
      image: "/images/darkcoffee.png",
    },
    {
      id: 3,
      name: "Cheese Burger",
      category: "Burger",
      price: 199,
      rating: 4.7,
      image: "/images/buger.png",
    },
    {
      id: 4,
      name: "Chocolate Cake",
      category: "Dessert",
      price: 249,
      rating: 4.9,
      image: "/images/cake.png",
    },
    {
      id: 5,
      name: "Farmhouse Pizza",
      category: "Pizza",
      price: 349,
      rating: 4.8,
      image: "/images/pizza.png",
    },
    {
      id: 6,
      name: "Burger + Tea",
      category: "Drinks",
      price: 179,
      rating: 4.8,
      image: "/images/coffe+tea.png",
    },
  ];

  const categories = [
    "All",
    "Coffee",
    "Pizza",
    "Burger",
    "Dessert",
    "Drinks",
  ];

  const filteredItems = menuItems.filter((item) => {
    const categoryMatch =
      category === "All" || item.category === category;

    const searchMatch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return categoryMatch && searchMatch;
  });

  const addToCart = (item) => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingItem = cart.find(
      (cartItem) => cartItem.id === item.id
    );

    if (existingItem) {
      cart = cart.map((cartItem) =>
        cartItem.id === item.id
          ? {
              ...cartItem,
              quantity: cartItem.quantity + 1,
            }
          : cartItem
      );
    } else {
      cart.push({
        ...item,
        quantity: 1,
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    alert(`${item.name} added to cart!`);
  };

  const goToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    navigate("/order");
  };

  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity),
    0
  );

  return (
    <div className="menu-page">

      {/* HEADER */}
      <div className="menu-hero">
        <h1>Our Menu</h1>
        <p>Taste That Makes You Smile ❤️</p>
      </div>

      {/* CART BUTTON */}
      <div className="cart-top">
        <button onClick={goToCart}>
          🛒 Cart ({cartCount})
        </button>
      </div>

      {/* SEARCH */}
      <div className="menu-search">
        <input
          type="text"
          placeholder="Search Food..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
{/* BACK TO HOME */}

<div className="back-home-container">

  <button
    type="button"
    className="back-home-btn"
    onClick={() => navigate("/")}
  >
    ← Back to Home
  </button>

</div>
      {/* CATEGORY */}
      <div className="categories">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={
              category === cat ? "category active" : "category"
            }
          >
            {cat}
          </button>
        ))}
      </div>

      {/* FOOD CARDS */}
      <div className="menu-container">

        {filteredItems.length === 0 ? (
          <div className="no-food">
            <h2>😔 Food Not Found</h2>
            <p>Try another food name.</p>
          </div>
        ) : (
          <div className="food-grid">

            {filteredItems.map((item) => (
              <div className="food-card" key={item.id}>

                <img
                  src={item.image}
                  alt={item.name}
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />

                <div className="food-content">

                  <h2>{item.name}</h2>

                  <p className="food-category">
                    {item.category}
                  </p>

                  <div className="food-info">
                    <span className="price">
                      ₹{item.price}
                    </span>

                    <span className="rating">
                      ⭐ {item.rating}
                    </span>
                  </div>

                  <button
                    className="add-cart"
                    onClick={() => addToCart(item)}
                  >
                    🛒 Add to Cart
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>

      {/* BOTTOM CART */}
      {cartCount > 0 && (
        <div className="bottom-cart">
          <div>
            <strong>
              🛒 {cartCount} item
              {cartCount > 1 ? "s" : ""}
            </strong>

            <span>
              Your food is waiting!
            </span>
          </div>

          <button onClick={goToCart}>
            View Cart →
          </button>
        </div>
      )}

    </div>
  );
}

export default Menu;