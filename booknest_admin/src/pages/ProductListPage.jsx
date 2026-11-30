import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import useProductSearch from '../hooks/useProductSearch.jsx';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Toast from '../components/Toast.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Đọc params từ URL
  const qParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';
  const statusParam = searchParams.get('status') || '';
  const pageParam = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  // State ô search để người dùng gõ mượt
  const [searchInput, setSearchInput] = useState(qParam);
  const [categories, setCategories] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const [toastMessage, setToastMessage] = useState(location.state?.toast || '');
  const [deletingProduct, setDeletingProduct] = useState(null);

  // Lấy danh mục cho dropdown lọc
  useEffect(() => {
    api.get('/categories')
      .then((res) => setCategories(res.data || []))
      .catch((err) => console.error(err));
  }, []);

  // Cập nhật lại input nếu URL thay đổi (Back / Forward)
  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  const updateQuery = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === '' || val === null || val === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    setSearchParams(next);
  };

  // Debounce 500ms cho ô tìm kiếm
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== qParam) {
        updateQuery({ q: searchInput, page: 1 });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Hook tìm kiếm
  const searchArgs = {
    q: qParam,
    category: categoryParam,
    status: statusParam,
    page: pageParam,
  };
  const { data: products, total, loading, error } = useProductSearch(searchArgs, refreshKey);

  const totalPages = Math.ceil(total / 8) || 1;

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    try {
      await api.delete('/products/' + deletingProduct.id);
      setToastMessage('Đã xoá sản phẩm');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi xoá');
    } finally {
      setDeletingProduct(null);
    }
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

      {/* 4.3.1 Tìm kiếm và lọc */}
      <div className="filter-toolbar">
        <input
          type="text"
          data-testid="search-input"
          className="filter-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          data-testid="category-filter"
          className="filter-select"
          value={categoryParam}
          onChange={(e) => updateQuery({ category: e.target.value, page: 1 })}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          className="filter-select"
          value={statusParam}
          onChange={(e) => updateQuery({ status: e.target.value, page: 1 })}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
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
            onClick={() => setRefreshKey((k) => k + 1)}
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
        <>
          <ProductTable
            products={products}
            onEdit={(id) => navigate('/products/' + id + '/edit')}
            onDelete={(p) => setDeletingProduct(p)}
          />

          {/* 4.3.2 Phân trang */}
          <div data-testid="pagination" className="pagination-bar">
            <button
              type="button"
              data-testid="page-prev"
              className="btn btn-secondary"
              disabled={pageParam <= 1}
              onClick={() => pageParam > 1 && updateQuery({ page: pageParam - 1 })}
            >
              Trang trước
            </button>

            <span data-testid="page-current" className="page-number">
              {pageParam} / {totalPages}
            </span>

            <button
              type="button"
              data-testid="page-next"
              className="btn btn-secondary"
              disabled={pageParam >= totalPages}
              onClick={() => pageParam < totalPages && updateQuery({ page: pageParam + 1 })}
            >
              Trang sau
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingProduct)}
        message={'Bạn có chắc chắn muốn xoá "' + deletingProduct?.name + '"?'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingProduct(null)}
      />
    </main>
  );
}