import { supabase } from "../db.js";

// Hàm chuẩn hóa tiếng Việt
function normalizeVN(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Quy tắc nhận diện câu hỏi
const ruleBasedQueries = [
  // 1. Doanh thu theo tháng
  {
    pattern: /(doanh thu).*(thang|tháng).*nam\s*(\d{4})/,
    extract: (match) => parseInt(match[3], 10),
    handler: async (year) => {
      const { data, error } = await supabase
        .from('orders')
        .select('order_date, total_price')
        .gte('order_date', `${year}-01-01`)
        .lte('order_date', `${year}-12-31`);

      if (error) throw error;

      const result = {};
      data.forEach(row => {
        const month = new Date(row.order_date).toISOString().slice(0,7); // YYYY-MM
        result[month] = (result[month] || 0) + parseFloat(row.total_price);
      });

      const chartData = Object.entries(result)
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => a.label.localeCompare(b.label));

      return chartData;
    },
    label: (year) => `Doanh thu theo tháng trong năm ${year}`,
    chartType: 'bar'
  },

  // 2. Doanh thu theo quý
  {
    pattern: /(doanh thu).*(quy|quý).*nam\s*(\d{4})/,
    extract: (match) => parseInt(match[3], 10),
    handler: async (year) => {
      const { data, error } = await supabase
        .from('orders')
        .select('order_date, total_price')
        .gte('order_date', `${year}-01-01`)
        .lte('order_date', `${year}-12-31`);

      if (error) throw error;

      const result = {1:0,2:0,3:0,4:0};
      data.forEach(row => {
        const month = new Date(row.order_date).getMonth(); // 0-11
        const quarter = Math.floor(month / 3) + 1;
        result[quarter] += parseFloat(row.total_price);
      });

      const chartData = Object.entries(result)
        .map(([q, value]) => ({ label: `Quý ${q}`, value }));

      return chartData;
    },
    label: (year) => `Doanh thu theo quý trong năm ${year}`,
    chartType: 'bar'
  },

  // 3. Doanh thu theo sản phẩm
  {
    pattern: /(doanh thu).*(san pham|sản phẩm).*nam\s*(\d{4})/,
    extract: (match) => parseInt(match[3], 10),
    handler: async (year) => {
      const { data: orders, error } = await supabase
        .from('orderdetails')
        .select('product_id, quantity, price, orders(order_date)')
        .gte('orders.order_date', `${year}-01-01`)
        .lte('orders.order_date', `${year}-12-31`);

      if (error) throw error;

      const productMap = {};
      for (const row of orders) {
        const productId = row.product_id;
        productMap[productId] = (productMap[productId] || 0) + row.quantity * parseFloat(row.price);
      }

      const productNames = await supabase
        .from('products')
        .select('product_id, name');

      const chartData = Object.entries(productMap)
        .map(([id, value]) => {
          const product = productNames.data.find(p => p.product_id === id);
          return { label: product?.name || id, value };
        })
        .sort((a,b) => b.value - a.value);

      return chartData;
    },
    label: (year) => `Doanh thu theo sản phẩm trong năm ${year}`,
    chartType: 'bar'
  },

  // 4. Top 5 sản phẩm bán chạy
  {
    pattern: /(san pham|sản phẩm).*(ban chay|bán chạy|top).*(nam|năm)\s*(\d{4})/,
    extract: (match) => parseInt(match[4], 10),
    handler: async (year) => {
      const { data: orders, error } = await supabase
        .from('orderdetails')
        .select('product_id, quantity, orders(order_date)')
        .gte('orders.order_date', `${year}-01-01`)
        .lte('orders.order_date', `${year}-12-31`);

      if (error) throw error;

      const productMap = {};
      orders.forEach(row => {
        productMap[row.product_id] = (productMap[row.product_id] || 0) + row.quantity;
      });

      const productNames = await supabase
        .from('products')
        .select('product_id, name');

      const chartData = Object.entries(productMap)
        .map(([id, value]) => {
          const product = productNames.data.find(p => p.product_id === id);
          return { label: product?.name || id, value };
        })
        .sort((a,b) => b.value - a.value)
        .slice(0,5);

      return chartData;
    },
    label: (year) => `Top 5 sản phẩm bán chạy trong năm ${year}`,
    chartType: 'pie'
  },

  // 5. Số lượng đơn hàng theo ngày trong tháng
  {
    pattern: /so luong\s+(don hang|đơn hàng)(.*)?thang\s+(\d{1,2}).*nam\s+(\d{4})/,
    extract: (match) => ({ month: parseInt(match[3],10), year: parseInt(match[4],10) }),
    handler: async ({ month, year }) => {
      const { data, error } = await supabase
        .from('orders')
        .select('order_date')
        .gte('order_date', `${year}-${String(month).padStart(2,'0')}-01`)
        .lte('order_date', `${year}-${String(month).padStart(2,'0')}-31`);

      if (error) throw error;

      const result = {};
      data.forEach(row => {
        const day = new Date(row.order_date).getDate();
        result[day] = (result[day] || 0) + 1;
      });

      const chartData = Object.entries(result)
        .map(([label, value]) => ({ label, value }))
        .sort((a,b) => a.label - b.label);

      return chartData;
    },
    label: ({ month, year }) => `Số lượng đơn hàng theo ngày trong tháng ${month}/${year}`,
    chartType: 'line'
  }
];

// Xử lý NLP query
export const handleQuery = async (req, res) => {
  const { question } = req.body;

  if (!question || typeof question !== 'string') {
    return res.status(400).json({ error: 'Thiếu hoặc sai định dạng câu hỏi' });
  }

  const normalized = normalizeVN(question);
  let matched = null;
  let extractData = null;

  for (const rule of ruleBasedQueries) {
    const match = normalized.match(rule.pattern);
    if (match) {
      matched = rule;
      if (rule.extract) extractData = rule.extract(match);
      break;
    }
  }

  if (!matched) {
    return res.json({
      chartType: 'bar',
      labels: [],
      data: [],
      label: 'Không hiểu câu hỏi, vui lòng thử lại với từ khóa khác.'
    });
  }

  try {
    const chartData = await matched.handler(extractData);
    const label = typeof matched.label === 'function' ? matched.label(extractData) : matched.label;

    return res.json({
      chartType: matched.chartType,
      labels: chartData.map(d => d.label),
      data: chartData.map(d => d.value),
      label
    });
  } catch (err) {
    console.error('[Lỗi truy vấn NLP]', err.message);
    return res.status(500).json({
      error: 'Lỗi server khi truy vấn dữ liệu',
      detail: err.message
    });
  }
};
