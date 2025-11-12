// frontend/src/components/ActionBar.jsx
export default function ActionBar({ onAdd, onSearch }) {
  return (
    <div className="flex justify-between mb-4">
      <button onClick={onAdd} className="bg-blue-500 text-white px-4 py-2 rounded">
        + Thêm 
      </button>
      <input
        type="text"
        placeholder="Tìm kiếm..."
        onChange={(e) => onSearch(e.target.value)}
        className="border rounded px-3 py-2"
      />
    </div>
  );
}
