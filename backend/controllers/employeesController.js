// backend/controllers/employeesController.js
import {supabase} from '../db.js';

// Lấy toàn bộ danh sách nhân viên
export const getAllEmployees = async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('employees')
      .select('*')
      .order('employee_id', { ascending: true });

    if (error) {
      throw error;
    }

    // Sử dụng đúng biến data từ Supabase
    res.status(200).json({ success: true, data: data });
  } catch (err) {
    console.error('Lỗi khi lấy danh sách nhân viên:', err);
    res.status(500).json({ 
      message: 'Lỗi khi lấy danh sách nhân viên', 
      error: err.message 
    });
  }
};


//  Lấy chi tiết nhân viên theo ID
export const getEmployeeById = async (req, res) => {
  const { employee_id } = req.params;

  try {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('employee_id', employee_id)
      .single();

    if (error) {
      return res
        .status(404)
        .json({ message: 'Không tìm thấy nhân viên với ID này', error: error.message });
    }

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error(' Lỗi khi lấy dữ liệu nhân viên:', err);
    res.status(500).json({ message: 'Lỗi khi lấy dữ liệu nhân viên', error: err.message });
  }
};

//  Thêm nhân viên mới
export const addEmployee = async (req, res) => {
  const { employee_id, name, sex, email, phone, position,  hire_date } = req.body;

  if (!employee_id || !name || !sex || !email || !phone || !position || !hire_date) {
    return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin!' });
  }

  try {
    const { data, error } = await supabase
      .from('employees')
      .insert([{ employee_id, name, sex, email, phone, position, hire_date }])
      .select();

    if (error) throw error;

    res.status(201).json({ success: true, message: 'Nhân viên đã được thêm thành công!', data });
  } catch (err) {
    console.error('❌ Lỗi khi thêm nhân viên:', err);
    res.status(500).json({ message: 'Lỗi khi thêm nhân viên', error: err.message });
  }
};

// 🧩 Cập nhật thông tin nhân viên
export const updateEmployee = async (req, res) => {
  const { employee_id } = req.params;
  const { name, sex, email, phone, position, hire_date } = req.body;

  try {
    const { data, error } = await supabase
      .from('employees')
      .update({ name, sex, email, phone, position, hire_date })
      .eq('employee_id', employee_id)
      .select();

    if (error) throw error;

    res.status(200).json({ success: true, message: 'Thông tin nhân viên đã được cập nhật!', data });
  } catch (err) {
    console.error('❌ Lỗi khi cập nhật nhân viên:', err);
    res.status(500).json({ message: 'Lỗi khi cập nhật nhân viên', error: err.message });
  }
};

// 🧩 Xoá nhân viên
export const deleteEmployee = async (req, res) => {
  const { employee_id } = req.params;

  try {
    const { data, error } = await supabase
      .from('employees')
      .delete()
      .eq('employee_id', employee_id)
      .select();

    if (error) throw error;

    res.status(200).json({ success: true, message: 'Nhân viên đã được xoá!', data });
  } catch (err) {
    console.error('❌ Lỗi khi xóa nhân viên:', err);
    res.status(500).json({ message: 'Lỗi khi xóa nhân viên', error: err.message });
  }
};

// 🧩 Dashboard: Đếm tổng số nhân viên
export const getEmployeesCount = async (req, res) => {
  try {
    const { count, error } = await supabase
      .from('employees')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;

    res.status(200).json({ success: true, totalEmployees: count });
  } catch (err) {
    console.error('❌ Lỗi khi lấy tổng số nhân viên:', err);
    res.status(500).json({ message: 'Lỗi khi lấy tổng số nhân viên', error: err.message });
  }
};