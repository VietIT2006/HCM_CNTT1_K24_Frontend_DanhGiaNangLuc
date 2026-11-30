import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';

export default function ProductFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Tải danh mục và thông tin sản phẩm (nếu đang ở chế độ sửa)
  useEffect(() => {
    async function init() {
      try {
        const catRes = await api.get('/categories');
        setCategories(catRes.data);
      } catch (err) {
        console.error('Lỗi tải danh mục:', err);
      }

      if (isEdit) {
        try {
          const prodRes = await api.get(`/products/${id}`);
          setFormData({
            name: prodRes.data.name || '',
            sku: prodRes.data.sku || '',
            category: prodRes.data.category || '',
            price: prodRes.data.price ?? '',
            stock: prodRes.data.stock ?? '',
            status: prodRes.data.status || 'active',
          });
        } catch (err) {
          if (err.response?.status === 404) {
            setLoadError('Không tìm thấy sản phẩm');
          } else {
            setLoadError(err.response?.data?.message || 'Lỗi khi tải thông tin sản phẩm');
          }
        }
      }
    }
    init();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = () => {
    const newErrors = {};

    // name: Bắt buộc, 3 đến 100 ký tự sau khi trim
    const trimmedName = formData.name.trim();
    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
      newErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
    }

    // sku: Bắt buộc, đúng dạng AB-12345
    const skuRegex = /^[A-Z]{2}-\d{5}$/;
    if (!formData.sku || !skuRegex.test(formData.sku)) {
      newErrors.sku = 'SKU phải đúng định dạng AB-12345 (2 chữ in hoa, gạch ngang, 5 chữ số)';
    }

    // category: Bắt buộc chọn
    if (!formData.category) {
      newErrors.category = 'Vui lòng chọn danh mục';
    }

    // price: Số lớn hơn 0
    const priceNum = Number(formData.price);
    if (formData.price === '' || isNaN(priceNum) || priceNum <= 0) {
      newErrors.price = 'Giá phải là số lớn hơn 0';
    }

    // stock: Số nguyên, không âm
    const stockNum = Number(formData.stock);
    if (formData.stock === '' || isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
      newErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;

    setSubmitting(true);
    const payload = {
      name: formData.name.trim(),
      sku: formData.sku,
      category: formData.category,
      price: Number(formData.price),
      stock: Number(formData.stock),
      status: formData.status || 'active',
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        navigate('/products', { state: { toast: 'Đã cập nhật sản phẩm' } });
      } else {
        await api.post('/products', payload);
        navigate('/products', { state: { toast: 'Đã thêm sản phẩm' } });
      }
    } catch (err) {
      if (err.response?.status === 409) {
        // SKU bị trùng: hiển thị message của server ở field-error-sku
        setErrors((prev) => ({
          ...prev,
          sku: err.response.data?.message || 'SKU đã tồn tại',
        }));
      } else {
        alert(err.response?.data?.message || 'Có lỗi xảy ra khi lưu sản phẩm');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <main className="container">
        <div className="state-box error-box">
          <p>{loadError}</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/products')}
          >
            Quay lại danh sách
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      </div>

      <form data-testid="product-form" className="product-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="Nhập tên sản phẩm"
          />
          {errors.name && (
            <div data-testid="field-error-name" className="field-error">
              {errors.name}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">Mã SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={formData.sku}
            onChange={handleChange}
            placeholder="VD: VH-00001"
          />
          {errors.sku && (
            <div data-testid="field-error-sku" className="field-error">
              {errors.sku}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <div data-testid="field-error-category" className="field-error">
              {errors.category}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá (VNĐ)</label>
          <input
            id="price"
            name="price"
            type="number"
            value={formData.price}
            onChange={handleChange}
            placeholder="VD: 100000"
          />
          {errors.price && (
            <div data-testid="field-error-price" className="field-error">
              {errors.price}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={formData.stock}
            onChange={handleChange}
            placeholder="VD: 10"
          />
          {errors.stock && (
            <div data-testid="field-error-stock" className="field-error">
              {errors.stock}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>
          {errors.status && (
            <div data-testid="field-error-status" className="field-error">
              {errors.status}
            </div>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/products')}
          >
            Huỷ
          </button>
          <button
            type="submit"
            data-testid="submit-button"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
          </button>
        </div>
      </form>
    </main>
  );
}