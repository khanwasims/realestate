"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import styles from "./page.module.css";

export default function PropertiesPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);

  const [menuOpen, setMenuOpen] = useState(true);

  const [view, setView] = useState("welcome");

  const [properties, setProperties] = useState([]);

  const [loading, setLoading] = useState(false);

  // =============================
  // Authentication Check
  // =============================

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token) {
      router.push("/login");
      return;
    }

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, [router]);

  // =============================
  // Logout
  // =============================

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    router.push("/login");
  };

  // =============================
  // Fetch Properties
  // =============================

  const fetchProperties = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/properties",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch properties");
      }

      const data = await response.json();

      console.log("API Response:", data);

      let propertyList = [];

      if (Array.isArray(data)) {
        propertyList = data;
      } else if (Array.isArray(data.properties)) {
        propertyList = data.properties;
      } else if (Array.isArray(data.data)) {
        propertyList = data.data;
      } else {
        console.error("Unexpected API Response:", data);
        propertyList = [];
      }

      setProperties(propertyList);

      setView("view");
    } catch (error) {
      console.error("Fetch Error:", error);

      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <p>Loading...</p>;
  }

  return (
    <div className={styles.container}>
      {/* ================= Sidebar ================= */}

      <aside className={styles.sidebar}>
        <h2 className={styles.portalTitle}>
          Property Portal
        </h2>

        <p className={styles.userName}>
          Welcome,
          <br />
          <strong>{user.name}</strong>
        </p>

        <ul className={styles.menuList}>
          <li className={styles.menuItem}>
            <button
              className={styles.navBtn}
              onClick={() => setView("welcome")}
            >
              🏠 Home
            </button>
          </li>

          <li className={styles.menuItem}>
            <button
              className={styles.navBtn}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              🏢 Properties
              <span>{menuOpen ? "▲" : "▼"}</span>
            </button>

            {menuOpen && (
              <ul className={styles.subMenu}>
                <li>
                  <button
                    className={styles.subMenuBtn}
                    onClick={fetchProperties}
                  >
                    View Properties
                  </button>
                </li>

                <li>
                  <button
                    className={styles.subMenuBtn}
                    onClick={() => setView("add")}
                  >
                    Add Property
                  </button>
                </li>

                <li>
                  <button
                    className={styles.subMenuBtn}
                    onClick={() => setView("edit")}
                  >
                    Edit Property
                  </button>
                </li>

                <li>
                  <button
                    className={styles.subMenuBtn}
                    onClick={() => setView("delete")}
                  >
                    Delete Property
                  </button>
                </li>
              </ul>
            )}
          </li>
        </ul>

        <button
          className={styles.logoutBtn}
          onClick={logout}
        >
          Logout
        </button>
      </aside>

      {/* ================= Main ================= */}

      <main className={styles.mainContent}>
        {/* Welcome */}

        {view === "welcome" && (
          <div className={styles.card}>
            <h1>Welcome {user.name} 👋</h1>

            <p>
              Select an option from the left
              sidebar.
            </p>
          </div>
        )}

        {/* View Properties */}

        {view === "view" && (
          <div className={styles.card}>
            <h1>Properties</h1>

            {loading ? (
              <p>Loading properties...</p>
            ) : properties.length === 0 ? (
              <p>No properties found.</p>
            ) : (
              <div className={styles.propertyGrid}>
                {Array.isArray(properties) &&
                  properties.map((property) => (
                    <div
                      key={property.id || property._id}
                      className={styles.propertyCard}
                    >
                      <h3>{property.title}</h3>
                      <img
                        src={property.imageUrl}
                        alt={property.title}
                        className={styles.propertyImage}
                        onError={(e) => {
                          e.target.src =
                            "https://placehold.co/600x400?text=No+Image";
                        }}
                      />
                      <p>
                        <strong>Price:</strong>{" "}
                        ₹{property.price}
                      </p>

                      <p>
                        <strong>City:</strong>{" "}
                        {property.city}
                      </p>

                      <p>
                        <strong>Address:</strong>{" "}
                        {property.address}
                      </p>

                      <p>
                        <strong>Type:</strong>{" "}
                        {property.type}
                      </p>

                      <p>
                        <strong>Status:</strong>{" "}
                        {property.status}
                      </p>

                      <p>
                        <strong>Bedrooms:</strong>{" "}
                        {property.bedrooms}
                      </p>

                      <p>
                        <strong>Bathrooms:</strong>{" "}
                        {property.bathrooms}
                      </p>

                      <p>
                        <strong>Area:</strong>{" "}
                        {property.areaSqFt} sqft
                      </p>

                      <div className={styles.cardButtons}>
                        <button>
                          Edit
                        </button>

                        <button>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </div>
        )}

        {/* Add */}

        {view === "add" && (
          <div className={styles.card}>
            <h1>Add Property</h1>

            <p>
              Property form will be added in
              the next step.
            </p>
          </div>
        )}

        {/* Edit */}

        {view === "edit" && (
          <div className={styles.card}>
            <h1>Edit Property</h1>

            <p>
              Edit Property form will be added
              next.
            </p>
          </div>
        )}

        {/* Delete */}

        {view === "delete" && (
          <div className={styles.card}>
            <h1>Delete Property</h1>

            <p>
              Delete functionality will be
              added next.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}