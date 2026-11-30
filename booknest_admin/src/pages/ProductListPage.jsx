import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Toast from '../components/Toast.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Toast & Confirm Modal states
  const [toastMessage, setToastMessage] = useState(location.state?.toast || '');
  const [deletingProduct, setDeletingProduct] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/products', {
        params: { page: 1, limit: 8 },
      });
      setProducts(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Lỗi khi tải danh sách');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleEdit = (id) => {
    navigate(`/products/${id}/edit`);
  };

  const handleDeleteClick = (product) => {
    setDeletingProduct(product);
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setToastMessage('Đã xoá sản phẩm');
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi xoá sản phẩm');
    } finally {
      setDeletingProduct(null);
    }
  };

  const handleCancelDelete = () => {
    setDeletingProduct(null);
  };

  return (
    <main className="container">
      <Toast message={toastMessage} />

      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn btn-primary"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && (
        <div data-testid="loading" className="state-box">
          <p>Đang tải dữ liệu...</p>
        </div>
      )}

      {error && !loading && (
        <div data-testid="error-message" className="state-box error-box">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn btn-secondary"
            onClick={fetchProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state" className="state-box">
          <p>Không có sản phẩm nào</p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingProduct)}
        title="Xác nhận xoá"
        message={`Bạn có chắc chắn muốn xoá "${deletingProduct?.name}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </main>
  );
}