import { useState } from "react";
import { Plus, ChevronDown, ChevronUp, Search } from "lucide-react";

export const SearchBar = ({ value, onChange, placeholder }) => {
  return (
    <div className="relative mb-2 rounded-md bg-gray-100 hover:bg-gray-200 ml-2">
      <div className="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
        <Search size={18} />
      </div>
      <input
        className="w-full py-2 pl-8 pr-2 text-sm rounded-md bg-transparent focus:outline-none"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
    </div>
  );
};

export const CollapsibleSection = ({
  expanded,
  setExpanded,
  title,
  type,
  searchQuery,
  setSearchQuery,
  loading,
  selectedGazette,
  filteredMinisters = [],
  filteredPersons = [],
  gazetteWarnings = [],
  selectedGazetteIndex,
  getLatestUpdatedState,
  highlightMatch,
  onFetchPrevious,
}) => {
  const isMinisters = type === "ministers";
  const filteredData = isMinisters ? filteredMinisters : filteredPersons;
  const gazetteData = isMinisters
    ? selectedGazette?.ministers
    : selectedGazette?.persons;

  return (
    <div>
      {/* Header */}
      <div
        className="flex justify-between items-center cursor-pointer mb-1 select-none"
        onClick={() => setExpanded((prev) => !prev)}
      >
        <div className="font-semibold">{title}</div>
        <div
          className={`transition-transform duration-300 ${
            expanded ? "rotate-0" : "-rotate-90"
          }`}
        >
          {expanded ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
        </div>
      </div>

      {/* Collapsible Content */}
      {expanded && (
        <div>
          {/* Search */}
          <SearchBar
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isMinisters
                ? "Search ministers or departments"
                : "Search persons or portfolios"
            }
          />

          {/* Loading */}
          {loading ? (
            <div className="flex justify-center mt-4">
              <div className="loader border-4 border-blue-400 border-t-transparent rounded-full w-6 h-6 animate-spin"></div>
            </div>
          ) : !gazetteData ? (
            <div className="bg-yellow-100 text-yellow-800 p-4 mt-4 rounded-lg shadow text-center">
              <div className="font-semibold">
                ⚠️ No {isMinisters ? "ministers" : "persons"} available for this
                gazette.
              </div>
              <div>Please select another gazette or add {isMinisters ? "ministers" : "persons"}.</div>
            </div>
          ) : (
            <div className="overflow-auto max-h-72 mt-2 border rounded-lg shadow">
              <table className="min-w-full">
                <thead className="bg-blue-800 text-white">
                  <tr>
                    <th className="py-2 px-4 text-left text-sm font-bold">
                      {isMinisters ? "Minister" : "Person"}
                    </th>
                    <th className="py-2 px-4 text-left text-sm font-bold">
                      <div className="flex justify-between items-center">
                        {isMinisters ? "Departments" : "Portfolios"}
                        <div className="flex gap-2">
                          {selectedGazetteIndex === 0 && onFetchPrevious && (
                            <button
                              onClick={onFetchPrevious}
                              className="px-2 py-1 border rounded text-sm text-blue-300 hover:bg-blue-100 cursor-pointer"
                            >
                              Fetch previous president's last state
                            </button>
                          )}
                          {gazetteWarnings[selectedGazetteIndex] && (
                            <button
                              onClick={getLatestUpdatedState}
                              className="px-2 py-1 border rounded text-sm text-blue-600 hover:bg-blue-100"
                            >
                              Get latest updated state
                            </button>
                          )}
                        </div>
                      </div>
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="text-center py-3 italic text-gray-500">
                        No matching records found.
                      </td>
                    </tr>
                  ) : isMinisters ? (
                    filteredData.map((minister, idx) => (
                      <tr
                        key={idx}
                        className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}
                      >
                        <td
                          className="py-2 px-4 min-w-[150px]"
                          dangerouslySetInnerHTML={{
                            __html: `${idx + 1}. ${highlightMatch(minister.name, searchQuery)}`,
                          }}
                        />
                        <td className="py-2 px-4">
                          <ol className="ml-5 list-decimal text-sm text-gray-700">
                            {minister.departments.map((dept, dIdx) => (
                              <li
                                key={dIdx}
                                className="mb-1"
                                dangerouslySetInnerHTML={{ __html: highlightMatch(dept, searchQuery) }}
                              />
                            ))}
                          </ol>
                        </td>
                      </tr>
                    ))
                  ) : (
                    filteredData.map((person, idx) => (
                      <tr
                        key={idx}
                        className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}
                      >
                        <td
                          className="py-2 px-4 min-w-[150px]"
                          dangerouslySetInnerHTML={{
                            __html: highlightMatch(person.person_name, searchQuery),
                          }}
                        />
                        <td className="py-2 px-4">
                          <ul className="text-sm text-gray-700 list-none pl-0">
                            {person.portfolios.map((pf, dIdx) => (
                              <li
                                key={dIdx}
                                className="mb-1"
                                dangerouslySetInnerHTML={{
                                  __html: highlightMatch(`${pf.position} - ${pf.name}`, searchQuery),
                                }}
                              />
                            ))}
                          </ul>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const Toolbar = ({ onRefresh, onFetch, onSave, onDownload, gazette, scope }) => {
  if (!gazette) return null;

  return (
    <div className="flex justify-between mb-3 mt-2">
      <div className="flex gap-2">
        <button onClick={onRefresh} className="px-3 py-1 border rounded text-blue-600 hover:bg-blue-100 cursor-pointer">
          🔄 Refresh
        </button>
        <button onClick={onFetch} className="px-3 py-1 border rounded text-blue-600 hover:bg-blue-100 curser-pointer">
          🔄 Fetch from last saved
        </button>
        <button onClick={onSave} className="px-3 py-1 border rounded text-blue-600 hover:bg-blue-100 cursor-pointer">
          Save
        </button>
      </div>

      <div className="flex gap-2">
        <button onClick={() => onDownload(gazette.number, gazette.date, scope, "add")} className="px-3 py-1 border rounded hover:bg-gray-100 cursor-pointer">
          ADD CSV
        </button>
        <button onClick={() => onDownload(gazette.number, gazette.date, scope, "move")} className="px-3 py-1 border rounded hover:bg-gray-100 cursor-pointer">
          MOVE CSV
        </button>
        <button onClick={() => onDownload(gazette.number, gazette.date, scope, "terminate")} className="px-3 py-1 border rounded hover:bg-gray-100 cursor-pointer">
          TERMINATE CSV
        </button>
      </div>
    </div>
  );
};
