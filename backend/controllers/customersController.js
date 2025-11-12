import { supabase } from '../db.js';

//  Lấy toàn bộ danh sách khách hàng
export const getAllCustomers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('customer_id', { ascending: true });

    if (error) throw error;

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error('Lỗi khi lấy danh sách khách hàng:', err);
    res.status(500).json({ message: 'Lỗi khi lấy danh sách khách hàng', error: err.message });
  }
};

//  Lấy chi tiết khách hàng theo ID
export const getCustomerById = async (req, res) => {
  const customerId = req.params.customer_id;

  try {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('customer_id', customerId)
      .single();

    if (error) {
      return res.status(404).json({ message: 'Không tìm thấy khách hàng với ID này', error: error.message });
    }

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error('Lỗi khi lấy dữ liệu khách hàng:', err);
    res.status(500).json({ message: 'Lỗi khi lấy dữ liệu khách hàng', error: err.message });
  }
};

//  Thêm khách hàng mới
export const addCustomer = async (req, res) => {
  const { customer_id, name, email, phone, address } = req.body;

  if (!customer_id || !name || !email || !phone || !address) {
    return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin!' });
  }

  try {
    const { data, error } = await supabase
      .from('customers')
      .insert([{ customer_id, name, email, phone, address }]);

    if (error) throw error;

    res.status(201).json({ success: true, message: 'Khách hàng đã được thêm thành công!', data });
  } catch (err) {
    console.error('Lỗi khi thêm khách hàng:', err);
    res.status(500).json({ message: 'Lỗi khi thêm khách hàng', error: err.message });
  }
};

//  Cập nhật thông tin khách hàng
export const updateCustomer = async (req, res) => {
  const customerId = req.params.customer_id;
  const { customer_id, name, email, phone, address } = req.body;

  if (!customer_id || !name || !email || !phone || !address) {
    return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin!' });
  }

  try {
    const { data, error } = await supabase
      .from('customers')
      .update({ customer_id, name, email, phone, address })
      .eq('customer_id', customerId);

    if (error) throw error;

    res.status(200).json({ success: true, message: 'Khách hàng đã được cập nhật thành công!', data });
  } catch (err) {
    console.error('Lỗi khi cập nhật khách hàng:', err);
    res.status(500).json({ message: 'Lỗi khi cập nhật khách hàng', error: err.message });
  }
};

//  Xóa khách hàng
export const deleteCustomer = async (req, res) => {
  const { customer_id } = req.params;

  try {
    const { data, error } = await supabase
      .from('customers')
      .delete()
      .eq('customer_id', customer_id);

    if (error) throw error;

    res.status(200).json({ success: true, message: 'Khách hàng đã được xóa thành công!', data });
  } catch (err) {
    console.error('Lỗi khi xóa khách hàng:', err);
    res.status(500).json({ message: 'Lỗi khi xóa khách hàng', error: err.message });
  }
};
