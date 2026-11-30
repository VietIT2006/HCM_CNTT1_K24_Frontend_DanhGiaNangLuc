import React from 'react';
import { categoryNames } from '../data/sample.js';

export default function ProductRow({ product, onEdit, onDelete }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price) + ' đ';
  };

  const categoryName = categoryNames[product.category] || product.category;

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên" className="col-name">{product.name}</td>
      <td data-label="SKU" className="col-sku">{product.sku}</td>
      <td data-label="Danh mục" className="col-category">{categoryName}</td>
      <td data-label="Giá" className="col-price">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho" className="col-stock">
        {product.stock === 0 ? (
          <span className="stock-out">Hết sách</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái" className="col-status">
        <span
          data-testid="product-status"
          className={`status-badge ${product.status === 'active' ? 'status-active' : 'status-inactive'}`}
        >
          {product.status === 'active' ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác" className="col-actions">
        <button
          type="button"
          data-testid="edit-button"
          className="btn btn-outline"
          onClick={() => onEdit(product.id)}
        >
          Sửa
        </button>
        <button
          type="button"
          data-testid="delete-button"
          className="btn btn-danger-outline"
          onClick={() => onDelete(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}