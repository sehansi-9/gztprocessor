import { CircularProgress } from "@mui/material";
import { Plus, Minus } from "lucide-react";

const AmendmentPreview = ({
  adds,
  moves,
  terminates,
  handleChange,
  handleAddSection,
  handleDeleteSection,
  handleApproveCommit,
  committing,
  fetching,
}) => {
  const handleDissolveMove = (idx) => {
    const move = moves[idx];
    if (!move.department || !move.from_ministry || !move.to_ministry || move.position === "" || move.position === null) {
      alert("All Move fields must be filled to dissolve.");
      return;
    }

    adds.push({
      department: move.department,
      to_ministry: move.to_ministry,
      position: move.position,
    });

    terminates.push({
      department: move.department,
      from_ministry: move.from_ministry,
    });

    handleDeleteSection("moves", idx);
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mt-3 relative">
      {fetching && (
        <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10 rounded-xl">
          <CircularProgress />
        </div>
      )}

      {/* Adds Section */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-semibold">Adds</h3>
          <button
            onClick={() => handleAddSection("adds")}
            className="p-1 border-2 border-dashed border-blue-500 text-blue-500 rounded"
          >
            <Plus size={16} />
          </button>
        </div>
        {adds.map((item, idx) => (
          <div key={idx} className="bg-blue-100 border-l-4 border-blue-500 rounded p-3 mb-2 flex gap-2 items-center shadow">
            <input
              className="flex-1 border-b border-gray-300 focus:outline-none focus:border-blue-500"
              placeholder="Department"
              value={item.department}
              onChange={(e) => handleChange("adds", idx, "department", e.target.value)}
            />
            <input
              className="flex-1 border-b border-gray-300 focus:outline-none focus:border-blue-500"
              placeholder="To Ministry"
              value={item.to_ministry}
              onChange={(e) => handleChange("adds", idx, "to_ministry", e.target.value)}
            />
            <input
              className="w-20 border-b border-gray-300 focus:outline-none focus:border-blue-500"
              type="number"
              placeholder="Position"
              value={item.position}
              onChange={(e) => handleChange("adds", idx, "position", e.target.value)}
            />
            <button
              onClick={() => handleDeleteSection("adds", idx)}
              className="text-blue-500 p-1"
            >
              <Minus size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Terminates Section */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-semibold">Terminates</h3>
          <button
            onClick={() => handleAddSection("terminates")}
            className="p-1 border-2 border-dashed border-red-500 text-red-500 rounded"
          >
            <Plus size={16} />
          </button>
        </div>
        {terminates.map((item, idx) => (
          <div key={idx} className="bg-red-100 border-l-4 border-red-500 rounded p-3 mb-2 flex gap-2 items-center shadow">
            <input
              className="flex-1 border-b border-gray-300 focus:outline-none focus:border-red-500"
              placeholder="Department"
              value={item.department}
              onChange={(e) => handleChange("terminates", idx, "department", e.target.value)}
            />
            <input
              className="flex-1 border-b border-gray-300 focus:outline-none focus:border-red-500"
              placeholder="From Ministry"
              value={item.from_ministry}
              onChange={(e) => handleChange("terminates", idx, "from_ministry", e.target.value)}
            />
            <button
              onClick={() => handleDeleteSection("terminates", idx)}
              className="text-red-500 p-1"
            >
              <Minus size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Moves Section */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-semibold">Moves</h3>
          <button
            onClick={() => handleAddSection("moves")}
            className="p-1 border-2 border-dashed border-orange-400 text-orange-400 rounded"
          >
            <Plus size={16} />
          </button>
        </div>
        {moves.map((item, idx) => (
          <div key={idx} className="bg-orange-100 border-l-4 border-orange-400 rounded p-3 mb-2 flex gap-2 items-center shadow">
            <input
              className="flex-1 border-b border-gray-300 focus:outline-none focus:border-orange-400"
              placeholder="Department"
              value={item.department}
              onChange={(e) => handleChange("moves", idx, "department", e.target.value)}
            />
            <input
              className="flex-1 border-b border-gray-300 focus:outline-none focus:border-orange-400"
              placeholder="From Ministry"
              value={item.from_ministry}
              onChange={(e) => handleChange("moves", idx, "from_ministry", e.target.value)}
            />
            <input
              className="flex-1 border-b border-gray-300 focus:outline-none focus:border-orange-400"
              placeholder="To Ministry"
              value={item.to_ministry}
              onChange={(e) => handleChange("moves", idx, "to_ministry", e.target.value)}
            />
            <input
              className="w-20 border-b border-gray-300 focus:outline-none focus:border-orange-400"
              type="number"
              placeholder="Position"
              value={item.position}
              onChange={(e) => handleChange("moves", idx, "position", e.target.value)}
            />
            <button
              onClick={() => handleDissolveMove(idx)}
              className="px-2 py-1 border border-gray-400 rounded text-sm"
            >
              BREAK
            </button>
            <button
              onClick={() => handleDeleteSection("moves", idx)}
              className="text-orange-400 p-1"
            >
              <Minus size={16} />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={handleApproveCommit}
        disabled={committing}
        className={`mt-3 px-4 py-2 rounded text-white font-semibold ${
          committing ? "bg-green-300 cursor-not-allowed" : "bg-green-500 hover:bg-green-600"
        }`}
      >
        {committing ? "Committing..." : "Approve & Commit Gazette"}
      </button>
    </div>
  );
};

export default AmendmentPreview;
