export default function DataTable({ columns, data, onEdit, onDelete, onDetail }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border border-gray-300 border-collapse  text-sm text-gray-700">
        <thead>
          <tr className="bg-gray-100 text-gray-800 text-center">
            <th className="border border-gray-300 p-2 w-12">STT</th>
            {columns.map((col) => (
              <th
                key={col}
                className="border border-gray-300 p-2 capitalize text-center"
              >
                {col}
              </th>
            ))}
            {(onEdit || onDelete || onDetail) && (
              <th className="border border-gray-300 p-2 w-36">Thao tác</th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((item, idx) => (
            <tr
              key={item.employee_id ?? idx}
              className="hover:bg-gray-50 even:bg-gray-50/60"
            >
              <td className="border border-gray-300 p-2 text-center  font-medium">
                {idx + 1}
              </td>
              {columns.map((col) => (
                <td
                  key={col}
                  className="border border-gray-300 p-2 text-left truncate"
                >
                  {item[col] ?? ""}
                </td>
              ))}
              {(onEdit || onDelete || onDetail) && (
                <td className="border border-gray-300 p-2 text-center flex justify-center gap-2">
                  {onDetail && (
                    <button
                      onClick={() => onDetail(item)}
                      className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-2 py-1 rounded"
                    >
                      Chi tiết
                    </button>
                  )}
                  {onEdit && (
                    <button
                      onClick={() => onEdit(item)}
                      className="bg-yellow-400 hover:bg-yellow-500 text-white text-sm px-2 py-1 rounded"
                    >
                      Sửa
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(item)}
                      className="bg-red-500 hover:bg-red-600 text-white text-sm px-2 py-1 rounded"
                    >
                      Xóa
                    </button>
                  )}
                  
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
