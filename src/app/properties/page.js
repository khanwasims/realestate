"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import styles from "./page.module.css";

const initialFormState = {
  title: "",
  description: "",
  price: "",
  city: "",
  address: "",
  type: "Sale",
  status: "Available",
  bedrooms: "",
  bathrooms: "",
  areaSqFt: "",
  imageUrl: "",
};

const getPropertyId = (property) => property.id || property._id;

export default function PropertiesPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(true);
  const [view, setView] = useState("welcome");
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [propertyForm, setPropertyForm] = useState(initialFormState);
  const [selectedIds, setSelectedIds] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");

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

  useEffect(() => {
    if (view === "edit" || view === "delete") {
      loadProperties(true);
      setSelectedIds([]);
      setShowDeleteModal(false);
      setShowEditModal(false);
    }
  }, [view]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const getHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const parsePropertyResponse = (data) => {
    if (Array.isArray(data)) {
      return data;
    }
    if (data?.data && Array.isArray(data.data)) {
      return data.data;
    }
    if (data?.properties && Array.isArray(data.properties)) {
      return data.properties;
    }
    return [];
  };

  const ownedProperties = properties.filter(
    (property) => property.ownerId === user?.id
  );

  const loadProperties = async (keepView = false) => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/properties`, {
        headers: getHeaders(),
      });
      if (!response.ok) {
        throw new Error("Unable to load properties.");
      }
      const data = await response.json();
      const propertyList = parsePropertyResponse(data);
      setProperties(propertyList);
      if (!keepView) {
        setView("view");
      }
    } catch (error) {
      console.error(error);
      setAlertMessage("Unable to load properties. Please try again.");
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setPropertyForm(initialFormState);
    setSelectedProperty(null);
    setShowAddModal(true);
    setView("add");
  };

  const openEditProperty = (property) => {
    setSelectedProperty(property);
    setPropertyForm({
      title: property.title || "",
      description: property.description || "",
      price: property.price || "",
      city: property.city || "",
      address: property.address || "",
      type: property.type || "Sale",
      status: property.status || "Available",
      bedrooms: property.bedrooms || "",
      bathrooms: property.bathrooms || "",
      areaSqFt: property.areaSqFt || "",
      imageUrl: property.imageUrl || "",
    });
    setShowEditModal(true);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setPropertyForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleAddSubmit = async (event) => {
    event.preventDefault();
    setActionLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/properties`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(propertyForm),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to create property.");
      }
      setProperties((current) => [result.data, ...current]);
      setShowAddModal(false);
      setView("view");
      setAlertMessage("Property added successfully.");
    } catch (error) {
      console.error(error);
      setAlertMessage(error.message || "Unable to add property.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    if (!selectedProperty) return;
    setActionLoading(true);
    try {
      const propertyId = getPropertyId(selectedProperty);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/properties/${propertyId}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(propertyForm),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to update property.");
      }
      setProperties((current) =>
        current.map((item) =>
          getPropertyId(item) === propertyId ? result.data : item
        )
      );
      setShowEditModal(false);
      setAlertMessage("Property updated successfully.");
    } catch (error) {
      console.error(error);
      setAlertMessage(error.message || "Unable to update property.");
    } finally {
      setActionLoading(false);
    }
  };

  const toggleSelectProperty = (propertyId) => {
    setSelectedIds((current) =>
      current.includes(propertyId)
        ? current.filter((id) => id !== propertyId)
        : [...current, propertyId]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) {
      setAlertMessage("Select at least one property to delete.");
      return;
    }
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    setActionLoading(true);
    try {
      await Promise.all(
        selectedIds.map((propertyId) =>
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/properties/${propertyId}`, {
            method: "DELETE",
            headers: getHeaders(),
          })
        )
      );
      setProperties((current) =>
        current.filter((property) => !selectedIds.includes(getPropertyId(property)))
      );
      setSelectedIds([]);
      setShowDeleteModal(false);
      setAlertMessage("Selected properties deleted.");
    } catch (error) {
      console.error(error);
      setAlertMessage("Unable to delete selected properties.");
    } finally {
      setActionLoading(false);
    }
  };

  if (!user) {
    return <p>Loading...</p>;
  }

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <h2 className={styles.portalTitle}>Property Portal</h2>
        <p className={styles.userName}>
          Welcome,
          <br />
          <strong>{user.name}</strong>
        </p>

        <ul className={styles.menuList}>
          <li className={styles.menuItem}>
            <button className={styles.navBtn} onClick={() => setView("welcome")}>
              Home
            </button>
          </li>
          <li className={styles.menuItem}>
            <button className={styles.navBtn} onClick={() => setMenuOpen(!menuOpen)}>
              Properties
              <span>{menuOpen ? "▲" : "▼"}</span>
            </button>
            {menuOpen && (
              <ul className={styles.subMenu}>
                <li>
                  <button className={styles.subMenuBtn} onClick={() => loadProperties(false)}>
                    View Properties
                  </button>
                </li>
                <li>
                  <button className={styles.subMenuBtn} onClick={openAddModal}>
                    Add Property
                  </button>
                </li>
                <li>
                  <button className={styles.subMenuBtn} onClick={() => setView("edit")}>
                    Edit Property
                  </button>
                </li>
                <li>
                  <button className={styles.subMenuBtn} onClick={() => setView("delete")}>
                    Delete Property
                  </button>
                </li>
              </ul>
            )}
          </li>
        </ul>

        <button className={styles.logoutBtn} onClick={logout}>
          Logout
        </button>
      </aside>

      <main className={styles.mainContent}>
        {alertMessage && <div className={styles.alert}>{alertMessage}</div>}

        {view === "welcome" && (
          <div className={styles.card}>
            <h1>Welcome {user.name} 👋</h1>
            <p>Select an option from the left sidebar.</p>
          </div>
        )}

        {view === "view" && (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h1>Properties</h1>
                <p>Browse all available listings from the backend.</p>
              </div>
              <button className={styles.primaryBtn} onClick={() => loadProperties(false)}>
                Refresh
              </button>
            </div>
            {loading ? (
              <p>Loading properties...</p>
            ) : properties.length === 0 ? (
              <p>No properties found.</p>
            ) : (
              <div className={styles.propertyGrid}>
                {properties.map((property) => (
                  <div key={getPropertyId(property)} className={styles.propertyCard}>
                    <h3>{property.title}</h3>
                    <img
                      src={property.imageUrl || "https://placehold.co/600x400?text=No+Image"}
                      alt={property.title}
                      className={styles.propertyImage}
                      onError={(event) => {
                        event.target.src = "https://placehold.co/600x400?text=No+Image";
                      }}
                    />
                    <p>
                      <strong>Price:</strong> ₹{property.price}
                    </p>
                    <p>
                      <strong>City:</strong> {property.city}
                    </p>
                    <p>
                      <strong>Address:</strong> {property.address}
                    </p>
                    <p>
                      <strong>Type:</strong> {property.type}
                    </p>
                    <p>
                      <strong>Status:</strong> {property.status}
                    </p>
                    <p>
                      <strong>Bedrooms:</strong> {property.bedrooms}
                    </p>
                    <p>
                      <strong>Bathrooms:</strong> {property.bathrooms}
                    </p>
                    <p>
                      <strong>Area:</strong> {property.areaSqFt} sqft
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === "add" && (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h1>Add Property</h1>
                <p>Complete the form to create a new property listing.</p>
              </div>
              <button className={styles.primaryBtn} onClick={openAddModal}>
                Open Form
              </button>
            </div>
          </div>
        )}

        {view === "edit" && (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h1>Edit Property</h1>
                <p>Select a property from the list and open the edit popup.</p>
              </div>
              <button className={styles.primaryBtn} onClick={() => loadProperties(true)}>
                Refresh List
              </button>
            </div>
            {loading ? (
              <p>Loading properties...</p>
            ) : ownedProperties.length === 0 ? (
              <p>No editable properties found. Create a property or select one you own.</p>
            ) : (
              <div className={styles.listTable}>
                {ownedProperties.map((property) => (
                  <div key={getPropertyId(property)} className={styles.listRow}>
                    <div>
                      <h3>{property.title}</h3>
                      <p>{property.city} • ₹{property.price}</p>
                    </div>
                    <button className={styles.editBtn} onClick={() => openEditProperty(property)}>
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === "delete" && (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h1>Delete Property</h1>
                <p>Select one or more properties and confirm deletion.</p>
              </div>
              <button className={styles.dangerBtn} onClick={handleDeleteSelected}>
                Delete Selected
              </button>
            </div>
            {loading ? (
              <p>Loading properties...</p>
            ) : ownedProperties.length === 0 ? (
              <p>No deletable properties found. Create a property or select one you own.</p>
            ) : (
              <div className={styles.listTable}>
                {ownedProperties.map((property) => {
                  const propertyId = getPropertyId(property);
                  return (
                    <div key={propertyId} className={styles.listRow}>
                      <label className={styles.checkboxRow}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(propertyId)}
                          onChange={() => toggleSelectProperty(propertyId)}
                        />
                        <span>{property.title}</span>
                      </label>
                      <p>{property.city} • ₹{property.price}</p>
                    </div>
                  );
                })}
              </div>
            )}
            <div className={styles.selectionInfo}>
              {selectedIds.length} property selected{selectedIds.length === 1 ? "" : "ies"}
            </div>
          </div>
        )}

        {showAddModal && (
          <div className={styles.modalOverlay}>
            <div className={styles.modal}>
              <div className={styles.modalHeader}>
                <h2>Add Property</h2>
                <button className={styles.closeBtn} onClick={() => setShowAddModal(false)}>
                  ×
                </button>
              </div>
              <form className={styles.formGrid} onSubmit={handleAddSubmit}>
                <label>
                  Title
                  <input name="title" value={propertyForm.title} onChange={handleInputChange} required />
                </label>
                <label>
                  Description
                  <textarea name="description" value={propertyForm.description} onChange={handleInputChange} rows={4} required />
                </label>
                <label>
                  Price
                  <input name="price" type="number" value={propertyForm.price} onChange={handleInputChange} required />
                </label>
                <label>
                  City
                  <input name="city" value={propertyForm.city} onChange={handleInputChange} required />
                </label>
                <label>
                  Address
                  <input name="address" value={propertyForm.address} onChange={handleInputChange} required />
                </label>
                <label>
                  Type
                  <select name="type" value={propertyForm.type} onChange={handleInputChange}>
                    <option>Sale</option>
                    <option>Rent</option>
                  </select>
                </label>
                <label>
                  Status
                  <select name="status" value={propertyForm.status} onChange={handleInputChange}>
                    <option>Available</option>
                    <option>Sold</option>
                    <option>Pending</option>
                  </select>
                </label>
                <label>
                  Bedrooms
                  <input name="bedrooms" type="number" value={propertyForm.bedrooms} onChange={handleInputChange} />
                </label>
                <label>
                  Bathrooms
                  <input name="bathrooms" type="number" value={propertyForm.bathrooms} onChange={handleInputChange} />
                </label>
                <label>
                  Area (sqft)
                  <input name="areaSqFt" type="number" value={propertyForm.areaSqFt} onChange={handleInputChange} />
                </label>
                <label>
                  Image URL
                  <input name="imageUrl" value={propertyForm.imageUrl} onChange={handleInputChange} />
                </label>
                <div className={styles.modalActions}>
                  <button type="button" className={styles.secondaryBtn} onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className={styles.primaryBtn}>
                    {actionLoading ? "Saving..." : "Save Property"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showEditModal && (
          <div className={styles.modalOverlay}>
            <div className={styles.modal}>
              <div className={styles.modalHeader}>
                <h2>Edit Property</h2>
                <button className={styles.closeBtn} onClick={() => setShowEditModal(false)}>
                  ×
                </button>
              </div>
              <form className={styles.formGrid} onSubmit={handleEditSubmit}>
                <label>
                  Title
                  <input name="title" value={propertyForm.title} onChange={handleInputChange} required />
                </label>
                <label>
                  Description
                  <textarea name="description" value={propertyForm.description} onChange={handleInputChange} rows={4} required />
                </label>
                <label>
                  Price
                  <input name="price" type="number" value={propertyForm.price} onChange={handleInputChange} required />
                </label>
                <label>
                  City
                  <input name="city" value={propertyForm.city} onChange={handleInputChange} required />
                </label>
                <label>
                  Address
                  <input name="address" value={propertyForm.address} onChange={handleInputChange} required />
                </label>
                <label>
                  Type
                  <select name="type" value={propertyForm.type} onChange={handleInputChange}>
                    <option>Sale</option>
                    <option>Rent</option>
                  </select>
                </label>
                <label>
                  Status
                  <select name="status" value={propertyForm.status} onChange={handleInputChange}>
                    <option>Available</option>
                    <option>Sold</option>
                    <option>Pending</option>
                  </select>
                </label>
                <label>
                  Bedrooms
                  <input name="bedrooms" type="number" value={propertyForm.bedrooms} onChange={handleInputChange} />
                </label>
                <label>
                  Bathrooms
                  <input name="bathrooms" type="number" value={propertyForm.bathrooms} onChange={handleInputChange} />
                </label>
                <label>
                  Area (sqft)
                  <input name="areaSqFt" type="number" value={propertyForm.areaSqFt} onChange={handleInputChange} />
                </label>
                <label>
                  Image URL
                  <input name="imageUrl" value={propertyForm.imageUrl} onChange={handleInputChange} />
                </label>
                <div className={styles.modalActions}>
                  <button type="button" className={styles.secondaryBtn} onClick={() => setShowEditModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className={styles.primaryBtn}>
                    {actionLoading ? "Saving..." : "Update Property"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showDeleteModal && (
          <div className={styles.modalOverlay}>
            <div className={styles.modal}>
              <div className={styles.modalHeader}>
                <h2>Confirm Delete</h2>
                <button className={styles.closeBtn} onClick={() => setShowDeleteModal(false)}>
                  ×
                </button>
              </div>
              <p>
                Are you sure you want to delete {selectedIds.length} selected property{selectedIds.length === 1 ? "" : "ies"}?
              </p>
              <div className={styles.modalActions}>
                <button type="button" className={styles.secondaryBtn} onClick={() => setShowDeleteModal(false)}>
                  Cancel
                </button>
                <button type="button" className={styles.dangerBtn} onClick={handleConfirmDelete}>
                  {actionLoading ? "Deleting..." : "Delete Now"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
