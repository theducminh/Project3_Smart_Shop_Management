import React, { useEffect, useState } from "react";
import supermarketImg from "../assets/anhsieuthi.jpg";
import apiClient from "../api/apiClient";
import { toast } from "react-toastify";
import { socket } from "../socket/index1.js";


const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({ title: "", content: "" });
  const [editingPost, setEditingPost] = useState(null); // post đang chỉnh sửa
  const [editData, setEditData] = useState({ title: "", content: "" });

  const role = localStorage.getItem("role");

  // ---------------------------
  // FETCH POSTS
  // ---------------------------
  const fetchPosts = async () => {
    try {
      const res = await apiClient.get("/api/posts");
      setPosts(res.data || []);
    } catch (err) {
      console.error("Fetch posts error:", err);
    }
  };

  // ---------------------------
  // SOCKET LISTENER
  // ---------------------------
  useEffect(() => {
  fetchPosts();

  socket.on("connect", () => {
    console.log("⚡ Socket connected:", socket.id);
    const role = localStorage.getItem("role");
    socket.emit("joinRoom", { room: role === "admin" ? "admins" : "general" });
  });

  const events = [
    ["post:new", (post) => setPosts(prev => [post, ...prev])],
    ["post:liked", (data) => setPosts(prev => prev.map(p => p.id === data.post_id ? { ...p, likes_count: data.likes_count } : p))],
    ["post:updated", (post) => setPosts(prev => prev.map(p => p.id === post.id ? post : p))],
    ["post:deleted", ({ id }) => setPosts(prev => prev.filter(p => p.id !== id))]
  ];

  events.forEach(([event, handler]) => socket.on(event, handler));

  return () => {
    events.forEach(([event, handler]) => socket.off(event, handler));
    socket.off("connect");
  };
}, []);


  // ---------------------------
  // ADMIN: CREATE POST
  // ---------------------------
  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newPost.title.trim()) return;

    try {
      await apiClient.post("/api/posts", newPost);
      setNewPost({ title: "", content: "" });
      toast.success("Đăng bài thành công");
    } catch (err) {
      console.error("Create post error:", err);
    }
  };

  // ---------------------------
  // LIKE
  // ---------------------------
  const handleLike = async (id) => {
    try {
      await apiClient.post(`/api/posts/${id}/like`);
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  // ---------------------------
  // ADMIN: DELETE POST
  // ---------------------------
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xoá bài viết này?")) return;

    try {
      await apiClient.delete(`/api/posts/${id}`);
      toast.success("Xoá bài viết thành công");
      // socket sẽ cập nhật lại UI
    } catch (err) {
      console.error("Delete post error:", err);
    }
  };

  // ---------------------------
  // ADMIN: START EDITING
  // ---------------------------
  const startEdit = (post) => {
    setEditingPost(post.id);
    setEditData({ title: post.title, content: post.content });
  };

  // ---------------------------
  // ADMIN: SAVE UPDATE
  // ---------------------------
  const handleUpdate = async (id) => {
    try {
      await apiClient.put(`/api/posts/${id}`, editData);
      setEditingPost(null);
    } catch (err) {
      console.error("Update post error:", err);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-10">
      {/* HERO */}
      <section className="bg-white rounded-xl p-6 shadow-md flex flex-col md:flex-row items-center gap-6">
        <div className="md:w-1/2 space-y-2">
          <h1 className="text-3xl font-bold text-blue-700">Siêu Thị ABC</h1>
          <p className="text-gray-600 text-lg">
            Chất lượng - Giá tốt - Phục vụ tận tâm.
          </p>
        </div>

        <img
          src={supermarketImg}
          alt="Siêu thị"
          className="rounded-xl shadow-md md:w-1/2"
        />
      </section>

      <div className="space-y-10">
        {/* --------------------------- */}
        {/* ADMIN CREATE FORM */}
        {/* --------------------------- */}
        {role === "admin" && (
          <div className="bg-white p-4 rounded-xl shadow">
            <h2 className="text-xl font-semibold mb-2">📝 Đăng bài mới</h2>

            <form onSubmit={handlePostSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Tiêu đề bài viết..."
                className="border w-full p-2 rounded-lg"
                value={newPost.title}
                onChange={(e) =>
                  setNewPost((prev) => ({ ...prev, title: e.target.value }))
                }
              />

              <textarea
                placeholder="Nội dung bài viết..."
                className="border w-full p-2 rounded-lg h-28"
                value={newPost.content}
                onChange={(e) =>
                  setNewPost((prev) => ({ ...prev, content: e.target.value }))
                }
              />

              <button
                type="submit"
                className="bg-blue-600 text-white w-full py-2 rounded-lg hover:bg-blue-700"
              >
                Đăng bài
              </button>
            </form>
          </div>
        )}

        {/* --------------------------- */}
        {/* POSTS LIST */}
        {/* --------------------------- */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold mb-2">📰 Bảng tin</h2>

          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition"
            >
              {editingPost === post.id ? (
                <>
                  {/* EDITING MODE */}
                  <input
                    className="border p-2 rounded w-full mb-2"
                    value={editData.title}
                    onChange={(e) =>
                      setEditData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                  />

                  <textarea
                    className="border p-2 rounded w-full h-28"
                    value={editData.content}
                    onChange={(e) =>
                      setEditData((prev) => ({
                        ...prev,
                        content: e.target.value,
                      }))
                    }
                  />

                  <div className="flex gap-3 mt-3">
                    <button
                      onClick={() => handleUpdate(post.id)}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg"
                    >
                      Lưu
                    </button>
                    <button
                      onClick={() => setEditingPost(null)}
                      className="bg-gray-400 text-white px-4 py-2 rounded-lg"
                    >
                      Hủy
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* VIEW MODE */}
                  <h3 className="text-xl font-bold text-gray-800">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 mt-1">{post.content}</p>

                  <div className="mt-3 flex items-center gap-3">
                    <button
                      onClick={() => handleLike(post.id)}
                      className="text-red-500 text-xl hover:scale-110 transition"
                    >
                      ❤️
                    </button>
                    <span className="text-gray-600">
                      {post.likes_count || 0} lượt thích
                    </span>

                    {/* ADMIN BUTTONS */}
                    {role === "admin" && (
                      <div className="ml-auto flex gap-2">
                        <button
                          onClick={() => startEdit(post)}
                          className="px-3 py-1 rounded bg-yellow-500 text-white hover:bg-yellow-600"
                        >
                          ✏️ Sửa
                        </button>

                        <button
                          onClick={() => handleDelete(post.id)}
                          className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                        >
                          🗑️ Xoá
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}

          {posts.length === 0 && (
            <p className="text-gray-500">Chưa có bài viết nào.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
