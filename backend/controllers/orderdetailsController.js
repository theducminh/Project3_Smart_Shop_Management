import { supabase } from "../db.js"; // import supabase client đã cấu hình

// Lấy toàn bộ danh sách chi tiết đơn hàng theo order_id
export const getAllOrderDetails = async (req, res) => {
  const orderId = req.params.order_id;
  try {
    const { data, error } = await supabase
      .from("orderdetails")
      .select("*")
      .eq("order_id", orderId)
      .order("product_id", { ascending: true });

    if (error) throw error;

    res.json(data);
  } catch (err) {
    console.error("Lỗi khi lấy danh sách chi tiết đơn hàng:", err);
    res.status(500).json({ error: err.message });
  }
};

// Lấy chi tiết đơn hàng theo order_id và product_id
export const getOrderDetailById = async (req, res) => {
  const { order_id, product_id } = req.params;
  try {
    const { data, error } = await supabase
      .from("orderdetails")
      .select("*")
      .eq("order_id", order_id)
      .eq("product_id", product_id)
      .single(); // lấy 1 row

    if (error) throw error;

    res.json(data);
  } catch (err) {
    console.error("Lỗi khi lấy dữ liệu chi tiết đơn hàng:", err);
    res.status(500).json({ message: "Lỗi khi lấy dữ liệu chi tiết đơn hàng", error: err.message });
  }
};

// Thêm chi tiết đơn hàng mới
export const addOrderDetail = async (req, res) => {
  const { order_id, product_id, quantity } = req.body;
  if (!order_id || !product_id || !quantity || quantity <= 0) {
    return res.status(400).json({ message: "Vui lòng điền đầy đủ thông tin hợp lệ!" });
  }

  try {
    // Lấy giá sản phẩm
    const { data: productData, error: productError } = await supabase
      .from("products")
      .select("price")
      .eq("product_id", product_id)
      .single();
    if (productError) throw productError;

    const productPrice = productData.price;
    const subOrderPrice = productPrice * quantity;

    // Lấy tổng giá trị đơn hàng hiện tại
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .select("total_price")
      .eq("order_id", order_id)
      .single();
    if (orderError) throw orderError;

    const newTotalPrice = (orderData.total_price || 0) + subOrderPrice;

    // Cập nhật tổng giá trị đơn hàng
    await supabase
      .from("orders")
      .update({ total_price: newTotalPrice })
      .eq("order_id", order_id);

    // Thêm chi tiết đơn hàng
    const { data, error } = await supabase
      .from("orderdetails")
      .insert([{ order_id, product_id, quantity, price: subOrderPrice }]);
    if (error) throw error;

    res.status(201).json({ message: "Chi tiết đơn hàng đã được thêm thành công!", data });
  } catch (err) {
    console.error("Lỗi khi thêm chi tiết đơn hàng:", err);
    res.status(500).json({ message: "Lỗi khi thêm chi tiết đơn hàng", error: err.message });
  }
};


// Cập nhật chi tiết đơn hàng
export const updateOrderDetail = async (req, res) => {
  const {order_id: oldOrderId, product_id: oldProductId} = req.params;
  const { order_id, product_id, quantity } = req.body;

  if (!product_id || !quantity) {
    return res.status(400).json({ message: "Vui lòng điền đầy đủ thông tin!" });
  }
  

  try {
    // Lấy chi tiết cũ của sản phẩm trong đơn hàng
const { data: oldDetail, error: oldError } = await supabase
  .from("orderdetails")
  .select("price")
  .eq("order_id", oldOrderId)
  .eq("product_id", oldProductId)
  .single();

if (oldError) throw oldError;

const oldPrice = oldDetail?.price || 0;
console.log("Old price:", oldPrice);

    //Lấy giá sản phẩm
    const {data: productData, error: productError } = await supabase
      .from("products")
      .select("price")
      .eq("product_id", product_id)
      .single();
    
    if (productError) throw productError;

    const productPrice = productData.price;
    const subOrderPrice = productPrice * quantity;

    // Lấy tổng giá trị đơn hàng hiện tại
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .select("total_price")
      .eq("order_id", order_id)
      .single();
    if (orderError) throw orderError;

     const newTotalPrice = (orderData.total_price || 0) + subOrderPrice - oldPrice;

     // Cập nhật tổng giá trị đơn hàng
    await supabase
      .from("orders")
      .update({ total_price: newTotalPrice })
      .eq("order_id", order_id);
    
    const { data, error } = await supabase
      .from("orderdetails")
      .update({ order_id, product_id, quantity, price: subOrderPrice })
      .eq("order_id", oldOrderId)
      .eq("product_id", oldProductId);

    if (error) throw error;

    res.status(200).json({ message: "Chi tiết đơn hàng đã được cập nhật thành công!", data });
  } catch (err) {
    console.error("Lỗi khi cập nhật chi tiết đơn hàng:", err);
    res.status(500).json({ message: "Lỗi khi cập nhật chi tiết đơn hàng", error: err.message });
  }
};

// Xóa chi tiết đơn hàng
export const deleteOrderDetail = async (req, res) => {
  const id = req.params.id;

  try {
    const { data: oldDetail, error: oldError } = await supabase
      .from("orderdetails")
      .select("order_id, price")
      .eq("id", id)
      .maybeSingle();

    if (oldError) throw oldError;
    if (!oldDetail) {
      return res.status(404).json({ message: "Không tìm thấy chi tiết đơn hàng!" });
    }

    const { order_id: oid, price: oldPrice } = oldDetail;
    console.log("Old price:", oldPrice);

    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .select("total_price")
      .eq("order_id", oid)
      .maybeSingle();

    if (orderError) throw orderError;
    if (!orderData) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng tương ứng!" });
    }

    const newTotalPrice = orderData.total_price - oldPrice;

    const { error: updateError } = await supabase
      .from("orders")
      .update({ total_price: newTotalPrice })
      .eq("order_id", oid);

    if (updateError) throw updateError;

    const { data: deletedData, error: deleteError } = await supabase
      .from("orderdetails")
      .delete()
      .eq("id", id)
      .select();

    if (deleteError) throw deleteError;

    if (!deletedData || deletedData.length === 0) {
      return res.status(404).json({ message: "Không có chi tiết đơn hàng nào bị xóa!" });
    }

    res.status(200).json({
      message: "Chi tiết đơn hàng đã được xóa thành công!",
      deletedDetails: deletedData,
      newTotalPrice,
    });

  } catch (err) {
    console.error("Lỗi khi xóa chi tiết đơn hàng:", err);
    res.status(500).json({
      message: "Lỗi khi xóa chi tiết đơn hàng!",
      error: err.message,
    });
  }
};
// Lấy chi tiết theo id
export const getOrderDetailByIddetail = async (req, res) => {
  const id = req.params.id;
  try {
    const { data, error } = await supabase
      .from("orderdetails")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    console.error("Lỗi khi lấy dữ liệu chi tiết đơn hàng:", err);
    res.status(500).json({ message: "Lỗi khi lấy dữ liệu chi tiết đơn hàng", error: err.message });
  }
};
