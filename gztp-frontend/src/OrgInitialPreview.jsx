import {
  Plus,
  Minus,
  ChevronDown,
  ChevronRight,
  X,
} from "lucide-react";

export default function InitialPreview({
  transactions,
  expandedMinisters,
  toggleMinister,
  onAction,
  isMoved,
  moveList,
  handleApproveCommit,
  committing,
  fetching,
}) {
  return (
    <div className="relative bg-white rounded-2xl shadow-xl p-6">
      {fetching && (
        <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10 rounded-2xl">
          <div className="animate-spin h-10 w-10 border-4 border-gray-300 border-t-blue-500 rounded-full" />
        </div>
      )}

      <div className="flex flex-row gap-5">
        <div className="flex-1">
          {transactions.length === 0 ? (
            <div className="bg-blue-50 border-2 border-dashed border-blue-300 p-8 rounded-2xl flex flex-col items-center justify-center text-gray-500 mb-6">
              <p className="mb-4 font-medium">No ministers added to this gazette yet.</p>
              <button
                onClick={() => onAction && onAction("add_minister", { ministerIndex: -1 })}
                className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-xl shadow hover:bg-blue-600 transition-colors cursor-pointer"
              >
                <Plus size={20} />
                <span>Add First Minister</span>
              </button>
            </div>
          ) : (
            transactions.map((min, idx) => (
              <div
                key={idx}
                className="mb-6 bg-blue-100 border-l-6 border-blue-500 p-6 rounded-2xl shadow-lg"
              >
                {/* Minister header */}
                <div
                  className="flex items-center gap-2 mb-4 cursor-pointer select-none"
                  onClick={() => toggleMinister(idx)}
                >
                  {expandedMinisters[idx] ? (
                    <ChevronDown className="text-blue-500" />
                  ) : (
                    <ChevronRight className="text-blue-500" />
                  )}

                  <input
                    className="flex-1 px-4 py-2 rounded-lg font-semibold border focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={min.name}
                    onChange={(e) =>
                      onAction &&
                      onAction("minister_name", {
                        ministerIndex: idx,
                        value: e.target.value,
                      })
                    }
                    disabled={committing}
                    placeholder={`Minister ${idx + 1}`}
                  />

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAction && onAction("add_minister", { ministerIndex: idx });
                    }}
                    disabled={committing}
                    className="p-1 border-2 border-dashed border-blue-500 text-blue-500 rounded hover:bg-blue-100 cursor-pointer"
                  >
                    <Plus size={16} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAction && onAction("delete_minister", { ministerIndex: idx });
                    }}
                    disabled={committing || transactions.length <= 1}
                    className="p-1 border-2 border-dashed border-red-500 text-red-500 rounded hover:bg-red-100 cursor-pointer"
                  >
                    <Minus size={16} />
                  </button>
                </div>

                {/* Departments */}
                {expandedMinisters[idx] && (
                  <>
                    {min.departments && min.departments.length > 0 ? (
                      min.departments.map((dept, i) => (
                        <div
                          key={i}
                          className="ml-6 mb-4 bg-yellow-100 border-l-4 border-yellow-500 p-4 rounded-xl shadow-md"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                              value={dept.name}
                              onChange={(e) =>
                                onAction &&
                                onAction("dept_name", {
                                  ministerIndex: idx,
                                  deptIndex: i,
                                  value: e.target.value,
                                })
                              }
                              disabled={committing}
                              placeholder={`Department ${i + 1}`}
                            />

                            <button
                              onClick={() =>
                                onAction &&
                                onAction("add_department", {
                                  ministerIndex: idx,
                                  deptIndex: i,
                                })
                              }
                              disabled={committing}
                              className="p-1 border-2 border-dashed border-yellow-500 text-yellow-500 rounded hover:bg-yellow-100 cursor-pointer"
                            >
                              <Plus size={16} />
                            </button>

                            <button
                              onClick={() =>
                                onAction &&
                                onAction("delete_department", {
                                  ministerIndex: idx,
                                  deptIndex: i,
                                })
                              }
                              disabled={committing}
                              className="p-1 border-2 border-dashed border-red-500 text-red-500 rounded hover:bg-red-100 cursor-pointer"
                            >
                              <Minus size={16} />
                            </button>
                          </div>

                          {/* Previous Ministry */}
                          {dept.show_previous_ministry ? (
                            <div className="flex flex-wrap items-center gap-3 mt-3">
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={isMoved(min.name, dept.name)}
                                  onChange={() =>
                                    onAction &&
                                    onAction("toggle_move", {
                                      ministerName: min.name,
                                      departmentName: dept.name,
                                      previousMinistry: dept.previous_ministry,
                                    })
                                  }
                                  disabled={
                                    committing ||
                                    !(dept.previous_ministry?.trim())
                                  }
                                  className="w-4 h-4 cursor-pointer"
                                />

                                <span className="font-medium text-sm min-w-[160px]">
                                  Mark as a move from previous
                                </span>
                              </div>

                              <input
                                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 w-48"
                                value={dept.previous_ministry}
                                onChange={(e) =>
                                  onAction &&
                                  onAction("previous_ministry", {
                                    ministerIndex: idx,
                                    deptIndex: i,
                                    value: e.target.value,
                                  })
                                }
                                disabled={committing}
                                placeholder="Previous ministry"
                              />

                              <button
                                onClick={() =>
                                  onAction &&
                                  onAction("remove_previous_ministry_field", {
                                    ministerIndex: idx,
                                    deptIndex: i,
                                  })
                                }
                                className="text-red-600 text-sm hover:underline cursor-pointer"
                                disabled={committing}
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() =>
                                onAction &&
                                onAction("add_previous_ministry_field", {
                                  ministerIndex: idx,
                                  deptIndex: i,
                                })
                              }
                              disabled={committing}
                              className="flex items-center text-sm text-blue-600 mt-2 hover:underline cursor-pointer gap-1"
                            >
                              <Plus size={16} />
                              <span>Add Previous Ministry</span>
                            </button>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="ml-6 mb-4 bg-yellow-100 p-4 border-l-4 border-yellow-500 rounded-xl shadow-md flex justify-between items-center italic text-gray-700">
                        <span>No departments added yet.</span>
                        <button
                          className="flex items-center gap-1 px-3 py-1 border rounded border-yellow-500 text-yellow-500 hover:bg-yellow-100 cursor-pointer"
                          onClick={() =>
                            onAction &&
                            onAction("add_department", {
                              ministerIndex: idx,
                              deptIndex: -1,
                            })
                          }
                          disabled={committing}
                        >
                          <Plus size={16} className="inline-block" />
                          <span className="inline-block">Add</span>
                        </button>
                      </div>

                    )}
                  </>
                )}
              </div>
            ))
          )}

          <button
            onClick={handleApproveCommit}
            disabled={committing}
            className="px-4 py-2 bg-green-600 text-white rounded-xl shadow-lg hover:bg-green-700 mt-4 cursor-pointer"
          >
            {committing ? "Committing..." : "Approve & Commit Gazette"}
          </button>
        </div>

        {moveList.length > 0 && (
          <div className="flex-1 bg-gray-50 border border-gray-300 p-6 rounded-2xl shadow-md max-h-72 overflow-y-auto">
            <h2 className="font-semibold mb-4 text-lg">Departments Marked as Moves</h2>

            {moveList.map(({ dName, prevMinistry, mName }, i) => (
              <div
                key={i}
                className="flex items-center justify-between bg-blue-100 rounded-xl p-3 mb-2 shadow-inner hover:bg-blue-200 transition-colors"
              >
                <span className="text-sm font-medium">
                  “{dName}” moved from <strong>{prevMinistry}</strong> to <strong>{mName}</strong>
                </span>

                <button
                  onClick={() =>
                    onAction &&
                    onAction("toggle_move", {
                      ministerName: mName,
                      departmentName: dName,
                    })
                  }
                  className="text-red-600 hover:text-red-800 ml-2 cursor-pointer"
                >
                  <X />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}