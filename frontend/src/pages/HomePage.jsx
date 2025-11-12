// frontend/src/pages/HomePage.jsx
import React from "react";
import supermarketImg from "../assets/anhsieuthi.jpg";


const HomePage = () => (
  <div id="home" className="tab-pane">
    <div className="bg-white p-6 rounded-lg shadow-md space-y-8">
      <section>
        <h1 className="text-3xl font-bold text-blue-700 mb-3">
          Chào mừng đến với Siêu Thị ABC!
        </h1>
        <p className="text-gray-700 text-lg">
          Siêu Thị ABC là điểm đến mua sắm lý tưởng dành cho mọi gia đình. Chúng tôi cung cấp hàng ngàn mặt hàng đa dạng từ thực phẩm, đồ dùng gia đình, đồ điện tử, đến sản phẩm chăm sóc cá nhân, với phương châm:{" "}
          <strong>"Chất lượng - Giá tốt - Phục vụ tận tâm"</strong>.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-green-700 mb-2">
          Đội ngũ nhân viên chuyên nghiệp
        </h2>
        <p className="text-gray-700">
          Với hơn 200 nhân viên được đào tạo bài bản, thân thiện và tận tình, Siêu Thị ABC luôn sẵn sàng hỗ trợ khách hàng trong mọi nhu cầu. Đội ngũ quản lý giàu kinh nghiệm luôn không ngừng đổi mới để mang lại trải nghiệm tốt nhất.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-yellow-700 mb-2">
          Giá cả hợp lý, chất lượng đảm bảo
        </h2>
        <p className="text-gray-700">
          Chúng tôi luôn cam kết cung cấp sản phẩm với giá cả cạnh tranh đi kèm chất lượng rõ ràng, nguồn gốc xuất xứ minh bạch. Đặc biệt, các mặt hàng tươi sống luôn được kiểm tra kỹ lưỡng mỗi ngày.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-red-600 mb-2">
          Tin tức & Khuyến mãi nổi bật
        </h2>
        <ul className="list-disc list-inside text-gray-700">
          <li>🎉 Mừng sinh nhật Siêu Thị ABC - Giảm giá lên đến 50% từ 10–20/5!</li>
          <li>🍎 Mua 1 tặng 1 các mặt hàng trái cây tươi từ 6–10/5.</li>
          <li>🛒 Freeship đơn hàng từ 300.000đ trong bán kính 5km.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-indigo-700 mb-2">
          Uy tín tạo nên thương hiệu
        </h2>
        <p className="text-gray-700">
          Với hơn 10 năm hoạt động, Siêu Thị ABC đã và đang nhận được sự tin tưởng từ hàng triệu khách hàng. Chúng tôi cam kết:
        </p>
        <ul className="list-disc list-inside text-gray-700 mt-2">
          <li>✅ Hoàn tiền 100% nếu sản phẩm không đúng mô tả</li>
          <li>✅ Giao hàng nhanh, đúng hẹn</li>
          <li>✅ Hệ thống hỗ trợ khách hàng 24/7</li>
        </ul>
      </section>

      <section>
        <img
          src={supermarketImg}
          alt="Hình ảnh siêu thị"
          className="w-full rounded-md shadow-md mt-4"
        />
      </section>
    </div>
  </div>
);

export default HomePage;
