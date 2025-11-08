import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar, 
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";
import { FaSignOutAlt, FaBox, FaChartBar, FaExclamationTriangle } from 'react-icons/fa';
import "../styles/AdminDashboard.css";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedView, setSelectedView] = useState("products");
  const [purchaseStats, setPurchaseStats] = useState([]);
  const [reviewAnalysis, setReviewAnalysis] = useState(null);
  // Charts data
  const [userStats, setUserStats] = useState(null);
  const [categorySales, setCategorySales] = useState([]);
  const [trendData, setTrendData] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    category: "",
    stock: 0,
    image: "",
  });
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortByStock, setSortByStock] = useState(false);

  const handleAddProduct = () => { setEditingProduct(null); setFormData({ name: '', description: '', price: 0, category: '', stock: 0, image: '' }); setShowModal(true); };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No authentication token found");

        const headers = { Authorization: `Bearer ${token}` };

        // Categories
        const categoriesRes = await axios.get(
          "http://localhost:5000/api/products/categories",
          { headers }
        );
        const uniqueCategories = Array.isArray(categoriesRes.data)
          ? categoriesRes.data.filter((cat) => cat !== "All")
          : [];
        setCategories(["All", ...uniqueCategories]);

        // Products
        const productsRes = await axios.get(
          "http://localhost:5000/api/admin/products",
          { headers }
        );
        const productsData = Array.isArray(productsRes.data)
          ? productsRes.data
          : productsRes.data?.data || [];
        setProducts(productsData);
        setFilteredProducts(productsData);

        // Charts: User stats
        const statsRes = await axios.get(
          "http://localhost:5000/api/admin/users/stats",
          { headers }
        );
        setUserStats(statsRes.data.data);

        // Charts: Category stock
        const salesRes = await axios.get(
          "http://localhost:5000/api/admin/sales/categories",
          { headers }
        );
        setCategorySales(salesRes.data.data);

        // Charts: Purchase Stats
        const purchaseRes = await axios.get(
          "http://localhost:5000/api/admin/purchases/stats",
          { headers }
        );
        setPurchaseStats(purchaseRes.data.data);

        // Mock trend data (replace with real API later)
        setTrendData([
          { month: "Jan", sales: 30 },
          { month: "Feb", sales: 50 },
          { month: "Mar", sales: 40 },
          { month: "Apr", sales: 70 },
          { month: "May", sales: 60 },
        ]);
      } catch (error) {
        console.error("Fetch error:", error);
        setError(error.message);
        if (error.response?.status === 401) {
          alert("Session expired. Please login again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    let result = [...products];
    if (selectedCategory !== "All") {
      result = result.filter((product) => product.category === selectedCategory);
    }
    if (sortByStock) {
      result.sort((a, b) => (a.stock || 0) - (b.stock || 0));
    }
    setFilteredProducts(result);
  }, [products, selectedCategory, sortByStock]);

  useEffect(() => {
    if (selectedView === 'review-alert') {
      fetchReviewAnalysis();
    }
  }, [selectedView]);

  const fetchReviewAnalysis = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const response = await axios.get(
        "http://localhost:8000/api/review-analysis",
        { headers }
      );

      setReviewAnalysis(response.data);
    } catch (error) {
      console.error("Error fetching review analysis:", error);
      setError("Could not load review analysis");
    }
  };

  const confirmDelete = (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      handleDeleteProduct(productId);
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:5000/api/admin/products/${productId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Product deleted successfully');
      setProducts(prev => prev.filter(p => p._id !== productId));
    } catch (error) {
      console.error('Delete error:', error);
      alert(error.response?.data?.message || 'Failed to delete product');
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: product.image
    });
    setShowModal(true);
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      if (editingProduct) {
        const response = await axios.put(
          `http://localhost:5000/api/admin/products/${editingProduct._id}`,
          formData,
          { headers }
        );
        alert('Product updated successfully');
        setProducts(products.map(p =>
          p._id === editingProduct._id ? response.data.data || response.data : p
        ));
      } else {
        const response = await axios.post(
          'http://localhost:5000/api/admin/products',
          formData,
          { headers }
        );
        alert('Product added successfully');
        setProducts([...products, response.data.data || response.data]);
      }

      setShowModal(false);
    } catch (error) {
      console.error('Product save error:', error);
      alert(error.response?.data?.message || 'Failed to save product');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: Number(value)
    }));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/';
  };
  
  return (
    <div className="admin-dashboard-container">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h2>Admin Portal</h2>
        </div>
        <nav className="admin-sidebar-nav">
          <ul>
            <li
              className={selectedView === "products" ? "admin-sidebar-active" : ""}
              onClick={() => setSelectedView("products")}
            >
              <FaBox className="admin-sidebar-nav-icon" />
              <span>Products</span>
            </li>
            <li
              className={selectedView === "charts" ? "admin-sidebar-active" : ""}
              onClick={() => setSelectedView("charts")}
            >
              <FaChartBar className="admin-sidebar-nav-icon" />
              <span>Charts</span>
            </li>
            <li
              className={selectedView === "review-alert" ? "admin-sidebar-active" : ""}
              onClick={() => setSelectedView("review-alert")}
            >
              <FaExclamationTriangle className="admin-sidebar-nav-icon" />
              <span>Reviews Alert</span>
            </li>
          </ul>
        </nav>
        <div className="admin-sidebar-footer">
          <button
            className="admin-sidebar-btn admin-sidebar-logout-btn"
            onClick={handleLogout}
          >
            <FaSignOutAlt className="admin-sidebar-btn-icon" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-main-content">
        {error && <div className="error-message">{error}</div>}

        {selectedView === "products" && (
          <>
            <div className="dashboard-controls">
              <button className="add-product-btn" onClick={handleAddProduct}>
                Add Product
              </button>

              <div className="filter-controls">
                <div className="filter-group">
                  <label htmlFor="category-filter">Filter by Category:</label>
                  <select
                    id="category-filter"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={sortByStock}
                      onChange={(e) => setSortByStock(e.target.checked)}
                    />
                    Sort by Least Stock
                  </label>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <div className="products-table-container">
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Description</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Image</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map(product => (
                        <tr key={product._id}>
                          <td>{product._id}</td>
                          <td>{product.name}</td>
                          <td>{product.category}</td>
                          <td>{product.description}</td>
                          <td>${product.price.toFixed(2)}</td>
                          <td>{product.stock || 'N/A'}</td>
                          <td>
                            <img
                              src={`http://localhost:5000${product.image}`}
                              alt={product.name}
                              className="product-thumbnail"
                              onError={(e) =>
                                (e.target.src = 'http://localhost:5000/assets/placeholder-product.jpg')
                              }
                            />
                          </td>
                          <td className="actions-cell">
                            <button
                              className="edit-btn"
                              onClick={() => handleEditProduct(product)}
                            >
                              Edit
                            </button>
                            <button
                              className="delete-btn"
                              onClick={() => confirmDelete(product._id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="no-products">
                          No products found matching your criteria
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {showModal && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
                  <button className="close-btn" onClick={() => setShowModal(false)}>
                    &times;
                  </button>

                  <form onSubmit={handleSubmitProduct}>
                    <div className="form-group">
                      <label>Product Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Price</label>
                      <input
                        type="number"
                        name="price"
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={handleNumberChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Category</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select a category</option>
                        {categories.filter(cat => cat !== 'All').map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Stock Quantity</label>
                      <input
                        type="number"
                        name="stock"
                        min="0"
                        value={formData.stock}
                        onChange={handleNumberChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Image URL</label>
                      <input
                        type="text"
                        name="image"
                        value={formData.image}
                        onChange={handleInputChange}
                        placeholder="/assets/product.jpg"
                      />
                    </div>

                    <div className="form-actions">
                      <button type="button" onClick={() => setShowModal(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="submit-btn">
                        {editingProduct ? 'Update' : 'Add'} Product
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}

        {selectedView === "charts" && (
          <div className="charts-view">
            <h2>Charts Overview</h2>

            {/* Pie Chart: Hospitals vs Patients */}
            {userStats && (
              <div className="chart-container">
                <h3>Hospitals vs Patients</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Hospitals", value: userStats.hospitals },
                        { name: "Patients", value: userStats.patients },
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={100}
                      dataKey="value"
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {categorySales.length > 0 && (
              <div className="chart-container">
                <h3>Stock by Category</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categorySales}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="totalStock" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {purchaseStats.length > 0 && (
              <div className="chart-container">
                <h3>Purchases by Category</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={purchaseStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="totalQuantity" fill="#4CAF50" name="Purchased Qty" />
                    <Bar dataKey="totalValue" fill="#2196F3" name="Total Value ($)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {selectedView === "review-alert" && (
          <div className="review-alert-view">
            <h2>Review Analysis & Alerts</h2>

            {loading ? (
              <div className="loading">Loading review analysis...</div>
            ) : reviewAnalysis ? (

              <div className="review-analysis-container">
                {/* Summary Section */}
                <div className="analysis-section">
                  <h3>Summary</h3>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <h4>Total Reviews</h4>
                      <p className="stat-number">{reviewAnalysis.summary.total_reviews}</p>
                    </div>
                    <div className="stat-card">
                      <h4>Hospitals with Reviews</h4>
                      <p className="stat-number">{reviewAnalysis.summary.hospitals_with_reviews}</p>
                    </div>
                    <div className="stat-card">
                      <h4>Average Rating</h4>
                      <p className="stat-number">{reviewAnalysis.summary.average_rating.toFixed(2)}/5</p>
                    </div>
                    <div className="stat-card">
                      <h4>Reviews with Comments</h4>
                      <p className="stat-number">{reviewAnalysis.summary.percentage_with_comments.toFixed(1)}%</p>
                    </div>
                  </div>
                </div>

                {/* Rating Distribution */}
                <div className="analysis-section">
                  <h3>Rating Distribution</h3>
                  <div className="rating-bars">
                    {[5, 4, 3, 2, 1].map(rating => (
                      <div key={rating} className="rating-bar">
                        <span className="rating-label">{rating} stars</span>
                        <div className="bar-container">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${(reviewAnalysis.rating_distribution[rating] / reviewAnalysis.summary.total_reviews) * 100}%`
                            }}
                          ></div>
                        </div>
                        <span className="rating-count">{reviewAnalysis.rating_distribution[rating] || 0}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Alerts Section */}
                {/* <div className="analysis-section">
                  <h3>Alerts</h3>

                
                  <div className="alert-section">
                    <h4>Hospitals with Few Reviews (&lt;3)</h4>
                    {reviewAnalysis.alerts.few_reviews.length > 0 ? (
                      <div className="alert-list">
                        {reviewAnalysis.alerts.few_reviews.map(hospital => (
                          <div key={hospital.hospital_name} className="alert-item">
                            <span className="hospital-name">{hospital.hospital_name}</span>
                            <span className="alert-detail">{hospital.review_count} reviews</span>
                            <span className="alert-detail">Avg: {hospital.avg_rating.toFixed(2)}/5</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="no-alerts">No hospitals with few reviews</p>
                    )}
                  </div>

                
                  <div className="alert-section">
                    <h4>Hospitals with Low Ratings (&lt;2.5 with ≥3 reviews)</h4>
                    {reviewAnalysis.alerts.low_ratings.length > 0 ? (
                      <div className="alert-list">
                        {reviewAnalysis.alerts.low_ratings.map(hospital => (
                          <div key={hospital.hospital_name} className="alert-item">
                            <span className="hospital-name">{hospital.hospital_name}</span>
                            <span className="alert-detail">{hospital.review_count} reviews</span>
                            <span className="alert-detail rating-low">Avg: {hospital.avg_rating.toFixed(2)}/5</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="no-alerts">No hospitals with low ratings</p>
                    )}
                  </div>
                </div> */}

                {/* Top Hospitals */}
                <div className="analysis-section">
                  <h3>Top Hospitals by Review Count</h3>
                  <div className="top-hospitals-list">
                    {reviewAnalysis.top_hospitals.map((hospital, index) => (
                      <div key={hospital.hospital_name} className="top-hospital-item">
                        <span className="rank">{index + 1}</span>
                        <span className="hospital-name">{hospital.hospital_name}</span>
                        <span className="review-count">{hospital.review_count} reviews</span>
                        <span className="avg-rating">{hospital.avg_rating.toFixed(2)}/5</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Word Frequency */}
                <div className="analysis-section">
                  <h3>Most Frequent Words in Comments</h3>
                  <div className="word-cloud">
                    {Object.entries(reviewAnalysis.word_frequency).map(([word, count]) => (
                      <span key={word} className="word-tag">
                        {word} ({count})
                      </span>
                    ))}
                  </div>
                </div>

                {/* Sentiment Analysis */}
                <div className="analysis-section">
                  <h3>Sentiment Analysis</h3>
                  <div className="sentiment-stats">
                    <div className="sentiment-positive">
                      <h4>Positive Mentions</h4>
                      <p className="sentiment-count">{reviewAnalysis.sentiment_analysis.positive_mentions}</p>
                    </div>
                    <div className="sentiment-negative">
                      <h4>Negative Mentions</h4>
                      <p className="sentiment-count">{reviewAnalysis.sentiment_analysis.negative_mentions}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="error-message">{error || "No review data available"}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;