import { useState } from "react";
import Navbar from "../components/Navbar/Navbar";

const galleryItems = [
  {
    id: 1,
    category: "Food",
    type: "image",
    src: "/images/coffee.png",
    title: "Premium Coffee",
  },
  {
    id: 2,
    category: "Food",
    type: "image",
    src: "/images/darkcoffee.png",
    title: "Black Coffee",
  },
  {
    id: 3,
    category: "Food",
    type: "image",
    src: "/images/buger.png",
    title: "Veg Burger",
  },
  {
    id: 4,
    category: "Food",
    type: "image",
    src: "/images/cake.png",
    title: "Chocolate Cake",
  },
  {
    id: 5,
    category: "Cafe",
    type: "image",
    src: "/images/cafe.png",
    title: "Musafir Cafe",
  },
  {
    id: 6,
    category: "Interior",
    type: "image",
    src: "/images/cafe2.png",
    title: "Cafe Interior",
  },
  {
    id: 7,
    category: "Videos",
    type: "video",
    src: "/videos/hero1.mp4",
    title: "Cafe Video",
  },
  {
    id: 8,
    category: "Videos",
    type: "video",
    src: "/videos/hero2.mp4",
    title: "Coffee Making",
  },
];

function Gallery() {
  const [filter, setFilter] = useState("All");

  const filteredData =
    filter === "All"
      ? galleryItems
      : galleryItems.filter((item) => item.category === filter);

  return (
    <>
      <Navbar />

      <div className="bg-black text-white min-h-screen pt-24">

        {/* Hero */}
        <section className="text-center py-16 bg-gradient-to-r from-black via-[#3a2500] to-black">
          <h1 className="text-6xl font-bold text-yellow-400">
            Musafir Cafe Gallery
          </h1>

          <p className="mt-5 text-gray-300 text-xl">
            Every Moment Has A Story...
          </p>
        </section>

        {/* Filter Buttons */}
        <div className="flex justify-center flex-wrap gap-5 py-10">

          {["All", "Food", "Cafe", "Interior", "Videos"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`px-6 py-3 rounded-full font-semibold transition duration-300 ${
                filter === item
                  ? "bg-yellow-400 text-black"
                  : "bg-gray-800 text-white hover:bg-yellow-400 hover:text-black"
              }`}
            >
              {item}
            </button>
          ))}

        </div>

        {/* Gallery Grid */}

        <div className="max-w-7xl mx-auto px-6 pb-20">

          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-8">

            {filteredData.map((item) => (

              <div
                key={item.id}
                className="bg-[#1b1b1b] rounded-xl overflow-hidden shadow-lg hover:shadow-yellow-500/50 hover:scale-105 transition duration-500"
              >

                {item.type === "image" ? (

                  <img
                    src={item.src}
                    alt={item.title}
                    className="w-full h-64 object-cover"
                  />

                ) : (

                  <video
                    src={item.src}
                    controls
                    className="w-full h-64 object-cover"
                  />

                )}

                <div className="p-5">

                  <h2 className="text-2xl font-bold text-yellow-400">
                    {item.title}
                  </h2>

                  <p className="text-gray-400 mt-2">
                    {item.category}
                  </p>

                </div>

              </div>

            ))}

          </div>

        </div>

      </div>
    </>
  );
}

export default Gallery;