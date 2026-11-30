import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params, refreshKey = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const cleanParams = { limit: 8, page: params.page || 1 };
        if (params.q) cleanParams.q = params.q;
        if (params.category) cleanParams.category = params.category;
        if (params.status) cleanParams.status = params.status;

        const res = await api.get('/products', {
          params: cleanParams,
          signal: controller.signal,
        });
        setData(res.data.data || []);
        setTotal(res.data.total || 0);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
          return;
        }
        setError(err.response?.data?.message || err.message || 'Lỗi khi tải dữ liệu');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [params.q, params.category, params.status, params.page, refreshKey]);

  return { data, total, loading, error };
}