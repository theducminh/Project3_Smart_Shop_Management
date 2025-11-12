import { supabase } from '../db.js';

// Lấy toàn bộ danh sách sản phẩm
export const getAllProducts = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('product_id', { ascending: true });

    if (error) throw error;

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error('Lỗi khi lấy danh sách sản phẩm:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi lấy danh sách sản phẩm', error: err.message });
  }
};

// Lấy chi tiết sản phẩm theo ID
export const getProductById = async (req, res) => {
  const productId = req.params.product_id;

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('product_id', productId)
      .single();

    if (error) return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm', error: error.message });

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error('Lỗi khi lấy dữ liệu sản phẩm:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi lấy dữ liệu sản phẩm', error: err.message });
  }
};

// Thêm sản phẩm mới
export const addProduct = async (req, res) => {
  const { product_id, name, description, price, quantity, supplier_id } = req.body;

  if (!product_id || !name || !description || !price || !quantity || !supplier_id) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin!' });
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .insert([{ product_id, name, description, price, quantity, supplier_id }]);

    if (error) throw error;

    res.status(201).json({ success: true, message: 'Sản phẩm đã được thêm thành công!', data });
  } catch (err) {
    console.error('Lỗi khi thêm sản phẩm:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi thêm sản phẩm', error: err.message });
  }
};

// Cập nhật sản phẩm
export const updateProduct = async (req, res) => {
  const productId = req.params.product_id;
  const { name, description, price, quantity, supplier_id } = req.body;

  if (!name || !description || !price || !quantity || !supplier_id) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin!' });
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .update({ name, description, price, quantity, supplier_id })
      .eq('product_id', productId);

    if (error) throw error;

    res.status(200).json({ success: true, message: 'Sản phẩm đã được cập nhật thành công!', data });
  } catch (err) {
    console.error('Lỗi khi cập nhật sản phẩm:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi cập nhật sản phẩm', error: err.message });
  }
};

// Xóa sản phẩm
export const deleteProduct = async (req, res) => {
  const productId = req.params.product_id;

  try {
    const { data, error } = await supabase
      .from('products')
      .delete()
      .eq('product_id', productId);

    if (error) throw error;

    res.status(200).json({ success: true, message: 'Sản phẩm đã được xóa!', data });
  } catch (err) {
    console.error('Lỗi khi xóa sản phẩm:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi xóa sản phẩm', error: err.message });
  }
};
