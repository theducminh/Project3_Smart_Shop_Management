import { supabase } from "../db.js";

// Lấy toàn bộ đơn hàng
export const getAllOrders = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("order_id");

    if (error) throw error;
    res.json({ data });
  } catch (err) {
    console.error("Lỗi khi lấy danh sách đơn hàng:", err.message);
    res.status(500).json({ message: "Lỗi khi lấy danh sách đơn hàng", error: err.message });
  }
};

// Lấy chi tiết đơn hàng theo ID
export const getOrderById = async (req, res) => {
  const orderId = req.params.order_id;
  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("order_id", orderId)
      .single();

    if (error) {
      if (error.code === "PGRST116") { // không tìm thấy
        return res.status(404).json({ message: "Không tìm thấy đơn hàng với ID này" });
      }
      throw error;
    }
    res.json(data);
  } catch (err) {
    console.error("Lỗi khi lấy dữ liệu đơn hàng:", err.message);
    res.status(500).json({ message: "Lỗi khi lấy dữ liệu đơn hàng", error: err.message });
  }
};

// Thêm đơn hàng mới
export const addOrder = async (req, res) => {
  const { order_id, customer_id, order_date, status, total_price } = req.body;

  if (!order_id || !customer_id || !order_date || !status || total_price == null) {
    return res.status(400).json({ message: "Vui lòng điền đầy đủ thông tin!" });
  }

  try {
    const { data, error } = await supabase
      .from("orders")
      .insert([{ order_id, customer_id, order_date, status, total_price }]);

    if (error) throw error;
    res.status(201).json({ message: "Đơn hàng đã được thêm thành công!", data });
  } catch (err) {
    console.error("Lỗi khi thêm đơn hàng:", err.message);
    res.status(500).json({ message: "Lỗi khi thêm đơn hàng", error: err.message });
  }
};

// Cập nhật thông tin đơn hàng
export const updateOrder = async (req, res) => {
  const oldOrderId = req.params.order_id;
  const { order_id, customer_id, order_date, status, total_price } = req.body;

  if (!order_id || !customer_id || !order_date || !status || total_price == null) {
    return res.status(400).json({ message: "Vui lòng điền đầy đủ thông tin!" });
  }

  try {
    const { data, error } = await supabase
      .from("orders")
      .update({ order_id, customer_id, order_date, status, total_price })
      .eq("order_id", oldOrderId)
      .select();

    if (error) throw error;
    if (data.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng với ID này" });
    }

    res.json({ message: "Đơn hàng đã được cập nhật thành công!", data });
  } catch (err) {
    console.error("Lỗi khi cập nhật đơn hàng:", err.message);
    res.status(500).json({ message: "Lỗi khi cập nhật đơn hàng", error: err.message });
  }
};

// Xóa đơn hàng
export const deleteOrder = async (req, res) => {
  const orderId = req.params.order_id;
  try {
    const { data, error } = await supabase
      .from("orders")
      .delete()
      .eq("order_id", orderId)
      .select();

    if (error) throw error;
    if (data.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng với ID này" });
    }

    res.json({ message: "Đơn hàng đã được xóa thành công!" });
  } catch (err) {
    console.error("Lỗi khi xóa đơn hàng:", err.message);
    res.status(500).json({ message: "Lỗi khi xóa đơn hàng", error: err.message });
  }
};
