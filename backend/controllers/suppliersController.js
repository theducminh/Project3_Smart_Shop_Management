import { supabase } from '../db.js';

// Lấy toàn bộ danh sách nhà cung cấp
export const getAllSuppliers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('suppliers')
      .select('*')
      .order('supplier_id', { ascending: true });

    if (error) throw error;

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error('Lỗi khi lấy danh sách nhà cung cấp:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi lấy danh sách nhà cung cấp', error: err.message });
  }
};

// Lấy chi tiết nhà cung cấp theo ID
export const getSupplierById = async (req, res) => {
  const supplierId = req.params.supplier_id;

  try {
    const { data, error } = await supabase
      .from('suppliers')
      .select('*')
      .eq('supplier_id', supplierId)
      .single();

    if (error) return res.status(404).json({ success: false, message: 'Không tìm thấy nhà cung cấp', error: error.message });

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error('Lỗi khi lấy dữ liệu nhà cung cấp:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi lấy dữ liệu nhà cung cấp', error: err.message });
  }
};

// Thêm nhà cung cấp mới
export const addSupplier = async (req, res) => {
  const { supplier_id, name, email, phone, address } = req.body;

  if (!supplier_id || !name || !email || !phone || !address) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin!' });
  }

  try {
    const { data, error } = await supabase
      .from('suppliers')
      .insert([{ supplier_id, name, email, phone, address }]);

    if (error) throw error;

    res.status(201).json({ success: true, message: 'Nhà cung cấp đã được thêm thành công!', data });
  } catch (err) {
    console.error('Lỗi khi thêm nhà cung cấp:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi thêm nhà cung cấp', error: err.message });
  }
};

// Cập nhật thông tin nhà cung cấp
export const updateSupplier = async (req, res) => {
  const supplierId = req.params.supplier_id;
  const { name, email, phone, address } = req.body;

  try {
    const { data, error } = await supabase
      .from('suppliers')
      .update({ name, email, phone, address })
      .eq('supplier_id', supplierId);

    if (error) throw error;

    res.status(200).json({ success: true, message: 'Nhà cung cấp đã được cập nhật thành công!', data });
  } catch (err) {
    console.error('Lỗi khi cập nhật nhà cung cấp:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi cập nhật nhà cung cấp', error: err.message });
  }
};

// Xóa nhà cung cấp
export const deleteSupplier = async (req, res) => {
  const supplierId = req.params.supplier_id;

  try {
    const { data, error } = await supabase
      .from('suppliers')
      .delete()
      .eq('supplier_id', supplierId);

    if (error) throw error;

    res.status(200).json({ success: true, message: 'Nhà cung cấp đã được xóa!', data });
  } catch (err) {
    console.error('Lỗi khi xóa nhà cung cấp:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi xóa nhà cung cấp', error: err.message });
  }
};
