import "./Menu.css";
import { useNavigate } from "react-router-dom";
function Menu() {

  const navigate = useNavigate();

  const items = [
    {
      name: "White Coffee",
      image: "/images/coffee.png",
      price: "₹149",
    },
    {
      name: "Black Coffee",
      image: "/images/darkcoffee.png",
      price: "₹199",
    },
    {
      name: "Four in One",
      image: "/images/four in one.png",
      price: "₹499",
    },
    {
      name: "Chocolate Cake",
      image: "/images/cake.png",
      price: "₹249",
    },
  ];

  return (
    <section className="menu">

      <h2>Our Popular Menu</h2>

      <div className="menu-grid">

        {items.map((item, index) => (

          <div className="menu-card" key={index}>

            <img src={item.image} alt={item.name} />

            <h3>{item.name}</h3>

            <p>{item.price}</p>
<button
  onClick={() =>
    navigate("/order", {
      state: {
        item: item.name,
        price: item.price,
      },
    })
  }
>
  Order Now
</button>

          </div>

        ))}

      </div>

    </section>
  );
}

export default Menu;