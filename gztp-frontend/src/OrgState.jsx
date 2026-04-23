import { useState, useEffect } from "react";
import AddGazette from "./AddGazette";
import TransactionPreview from "./OrgTransactionPreview";
import { CollapsibleSection } from "./shared/ui";
import {
    fetchGazettesMeta,
    loadScopeState,
    handleGazetteCommittedShared,
    deriveLatestUpdatedState,
    handleFetchPrevious,
} from "./shared/state";
import { initialPresidentsData } from "./shared/data";
import { CircleAlert } from "lucide-react";

function highlightMatch(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, "gi");
    return text.replace(regex, '<mark class="bg-yellow-200">$1</mark>');
}

export default function StateTable() {
    const [data, setData] = useState(
        JSON.parse(JSON.stringify({ presidents: initialPresidentsData }))
    );
    const [selectedPresidentIndex, setSelectedPresidentIndex] = useState(0);
    const [selectedGazetteIndex, setSelectedGazetteIndex] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [expanded, setExpanded] = useState(true);
    const [refreshFlag, setRefreshFlag] = useState(false);

    // Warnings stored per president index
    const [gazetteWarnings, setGazetteWarnings] = useState({});

    const presidents = data.presidents || [];
    const selectedPresident = presidents[selectedPresidentIndex];
    const hasGazettes = selectedPresident?.gazettes?.length > 0;
    const selectedGazette = hasGazettes
        ? selectedPresident.gazettes[selectedGazetteIndex]
        : null;

    const filteredMinisters =
        selectedGazette?.ministers?.filter((minister) => {
            const query = searchQuery.toLowerCase();
            return (
                minister.name.toLowerCase().includes(query) ||
                minister.departments.some((d) => d.toLowerCase().includes(query))
            );
        }) || [];

    // Load ministers for selected gazette
    useEffect(() => {
        const loadState = async () => {
            const currentGazette =
                selectedPresident?.gazettes?.[selectedGazetteIndex];
            if (!currentGazette || currentGazette.ministers != null) return;

            setLoading(true);
            try {
                const backendMinisters = await loadScopeState(
                    "mindep",
                    currentGazette.date,
                    currentGazette.number
                );

                const updatedData = JSON.parse(JSON.stringify(data));

                if (backendMinisters?.length > 0) {
                    updatedData.presidents[selectedPresidentIndex].gazettes[
                        selectedGazetteIndex
                    ].ministers = backendMinisters;
                } else {
                    // fallback to previous gazette's ministers
                    let prevMinisters = [];
                    if (selectedGazetteIndex > 0) {
                        prevMinisters =
                            selectedPresident.gazettes[selectedGazetteIndex - 1]?.ministers ||
                            [];
                    } else if (selectedPresidentIndex > 0) {
                        const prevPresident = data.presidents[selectedPresidentIndex - 1];
                        const lastGazette =
                            prevPresident.gazettes?.[prevPresident.gazettes.length - 1];
                        prevMinisters = lastGazette?.ministers || [];
                    }
                    updatedData.presidents[selectedPresidentIndex].gazettes[
                        selectedGazetteIndex
                    ].ministers = prevMinisters;
                }

                setData(updatedData);
            } catch (err) {
                console.warn("Failed to fetch state:", err);
            } finally {
                setLoading(false);
            }
        };

        loadState();
    }, [data, selectedPresidentIndex, selectedGazetteIndex, refreshFlag]);

    // Automatically load draft transactions if they are missing
    useEffect(() => {
        const loadDraft = async () => {
            const currentGazette = selectedPresident?.gazettes?.[selectedGazetteIndex];
            if (!currentGazette || currentGazette.committed || currentGazette.transactions !== null) return;

            try {
                const { fetchTransactions } = await import('./shared/api');
                const res = await fetchTransactions(currentGazette.number);
                if (res.data) {
                    const updatedData = JSON.parse(JSON.stringify(data));
                    const g = updatedData.presidents[selectedPresidentIndex].gazettes[selectedGazetteIndex];
                    
                    // The backend returns the whole saved object or empty template
                    const saved = res.data;
                    if (currentGazette.gazette_format === 'initial') {
                        g.transactions = Array.isArray(saved) ? saved : (saved.transactions || []);
                    } else {
                        // Amendments often have nested transactions object from legacy code
                        const inner = saved.transactions || saved;
                        g.adds = inner.adds || [];
                        g.moves = inner.moves || [];
                        g.terminates = inner.terminates || [];
                        g.transactions = saved; 
                    }
                    setData(updatedData);
                }
            } catch (err) {
                console.warn("Failed to fetch draft transactions:", err);
            }
        };
        loadDraft();
    }, [selectedPresidentIndex, selectedGazetteIndex, selectedGazette?.number]);

    // Fetch gazettes for the selected president
    useEffect(() => {
        const fetchGazettes = async () => {
            if (!selectedPresident) return;
            if (selectedPresident.gazettes?.length > 0) return;

            const startDate = selectedPresident.created;
            const endDate = selectedPresident.endDate || new Date().toISOString().split("T")[0];

            try {
                const { gazettes, warnings } = await fetchGazettesMeta(
                    "mindep",
                    startDate,
                    endDate
                );

                setData(prev => {
                    const updated = JSON.parse(JSON.stringify(prev));
                    updated.presidents[selectedPresidentIndex].gazettes = gazettes;
                    return updated;
                });

                setGazetteWarnings(prev => ({
                    ...prev,
                    [selectedPresidentIndex]: warnings,
                }));
            } catch (err) {
                console.error("Failed to fetch gazettes:", err);
            }
        };

        fetchGazettes();
    }, [selectedPresidentIndex]);

    // Ensure warnings exist for all gazettes (handles switching presidents or new gazettes)
    useEffect(() => {
        if (!selectedPresident) return;

        const gazettes = selectedPresident.gazettes || [];
        setGazetteWarnings(prev => {
            const currentWarnings = prev[selectedPresidentIndex] || [];
            const updatedWarnings = gazettes.map((_, idx) => currentWarnings[idx] ?? false);
            return {
                ...prev,
                [selectedPresidentIndex]: updatedWarnings,
            };
        });
    }, [selectedPresidentIndex, selectedPresident?.gazettes]);

    const handleGazetteCommitted = (committedIndex) => {
        setGazetteWarnings(prev => ({
            ...prev,
            [selectedPresidentIndex]: handleGazetteCommittedShared(
                data,
                selectedPresidentIndex,
                committedIndex
            ),
        }));
    };

    const getLatestUpdatedState = () => {
        const updated = deriveLatestUpdatedState(
            data,
            selectedPresidentIndex,
            selectedGazetteIndex,
            "ministers"
        );
        setData(updated);
    };

    return (
        <div className="p-4 max-w-[1000px] mx-auto">
            <h2 className="text-2xl font-bold mb-3">Org State</h2>
            <div className="border-b my-4" />

            {/* Presidents */}
            {presidents.length === 0 ? (
                <div>
                    <p className="text-gray-500">⚠️ No presidents available.</p>
                    <button className="px-3 py-1 border rounded mt-2">Add President</button>
                </div>
            ) : (
                <div className="overflow-hidden max-w-full mb-4">
                    <div className="overflow-x-auto overflow-y-hidden px-1 py-1 pt-3 scrollbar-hide">
                        <div className="flex gap-8 items-start w-max relative">
                            {presidents.map((pres, idx) => (
                                <div
                                    key={idx}
                                    onClick={() => {
                                        setSelectedPresidentIndex(idx);
                                        setSelectedGazetteIndex(0);
                                    }}
                                    className={`flex flex-col items-center text-center cursor-pointer pb-4 transform transition-transform duration-300 ${idx === selectedPresidentIndex ? "scale-120" : "scale-80"
                                        }`}
                                >
                                    <img
                                        src={pres.imageUrl}
                                        alt={pres.name}
                                        className={`w-10 h-10 mb-1 rounded-full shadow ${idx === selectedPresidentIndex ? "shadow-lg" : "shadow"
                                            }`}
                                    />
                                    <span className="font-medium truncate">{pres.name}</span>
                                    <span className="text-xs text-gray-500">
                                        {pres.created
                                            ? `${pres.created.split("-")[0]} - ${pres.endDate?.split("-")[0] || "Present"
                                            }`
                                            : "N/A"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Gazette Tabs */}
            {hasGazettes ? (
                <>
                    <div className="flex overflow-x-auto whitespace-nowrap mb-3 gap-2 pb-1 pt-3">
                        {selectedPresident.gazettes.map((gazette, gIdx) => (
                            <div key={gIdx} className="relative inline-block mr-2">
                                <div
                                    onClick={() => setSelectedGazetteIndex(gIdx)}
                                    className={`px-3 py-2 cursor-pointer rounded-lg border ${gIdx === selectedGazetteIndex
                                            ? "border-blue-600 shadow-md"
                                            : "border-gray-300"
                                        } ${gazette.committed ? "bg-green-200" : "bg-red-200"}`}
                                >
                                    <div className="font-medium text-sm">{gazette.number}</div>
                                    <div className="text-xs text-gray-500">{gazette.date}</div>
                                </div>

                                {gazetteWarnings[selectedPresidentIndex]?.[gIdx] && (
                                    <div
                                        title="This gazette must be redone because of earlier changes"
                                        className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full flex items-center justify-center pointer-events-none"
                                    >
                                        <CircleAlert size={14} className="text-red-600" />
                                    </div>
                                )}
                            </div>
                        ))}

                        <AddGazette
                            onAdd={({
                                gazetteNumber,
                                gazetteDate,
                                gazetteType,
                                transactions,
                                adds,
                                moves,
                                terminates,
                            }) => {
                                const newGazette = {
                                    number: gazetteNumber,
                                    date: gazetteDate,
                                    gazette_format: gazetteType,
                                    ministers: null,
                                    transactions:
                                        gazetteType === "initial" ? transactions : undefined,
                                    adds: gazetteType === "amendment" ? adds || [] : [],
                                    moves: gazetteType === "amendment" ? moves || [] : [],
                                    terminates: gazetteType === "amendment" ? terminates || [] : [],
                                };

                                const updatedData = JSON.parse(JSON.stringify(data));
                                updatedData.presidents[selectedPresidentIndex].gazettes.push(
                                    newGazette
                                );
                                const newGazetteIndex =
                                    updatedData.presidents[selectedPresidentIndex].gazettes.length - 1;

                                setData(updatedData);

                                setGazetteWarnings(prev => ({
                                    ...prev,
                                    [selectedPresidentIndex]: [
                                        ...(prev[selectedPresidentIndex] || []),
                                        false,
                                    ],
                                }));

                                setSelectedGazetteIndex(newGazetteIndex);
                            }}
                        />
                    </div>

                    <CollapsibleSection
                        expanded={expanded}
                        setExpanded={setExpanded}
                        title="Current State"
                        type="ministers"
                        searchQuery={searchQuery}
                        loading={loading}
                        selectedGazette={selectedGazette}
                        setSearchQuery={setSearchQuery}
                        filteredMinisters={filteredMinisters}
                        gazetteWarnings={gazetteWarnings[selectedPresidentIndex]}
                        selectedGazetteIndex={selectedGazetteIndex}
                        getLatestUpdatedState={getLatestUpdatedState}
                        highlightMatch={highlightMatch}
                        onFetchPrevious={() =>
                            handleFetchPrevious(
                                "ministers",
                                selectedPresidentIndex,
                                data,
                                selectedGazetteIndex,
                                setData
                            )
                        }
                    />

                    <TransactionPreview
                        transactions={
                            Array.isArray(selectedGazette?.transactions)
                                ? selectedGazette.transactions
                                : Array.isArray(selectedGazette)
                                    ? selectedGazette
                                    : []
                        }
                        moves={
                            Array.isArray(selectedGazette?.moves)
                                ? selectedGazette.moves
                                : Array.isArray(selectedGazette?.transactions?.moves)
                                    ? selectedGazette.transactions.moves
                                    : []
                        }
                        adds={
                            Array.isArray(selectedGazette?.adds)
                                ? selectedGazette.adds
                                : Array.isArray(selectedGazette?.transactions?.adds)
                                    ? selectedGazette.transactions.adds
                                    : []
                        }
                        terminates={
                            Array.isArray(selectedGazette?.terminates)
                                ? selectedGazette.terminates
                                : Array.isArray(selectedGazette?.transactions?.terminates)
                                    ? selectedGazette.transactions.terminates
                                    : []
                        }
                        selectedGazetteFormat={selectedGazette.gazette_format}
                        data={data}
                        selectedPresidentIndex={selectedPresidentIndex}
                        selectedGazetteIndex={selectedGazetteIndex}
                        setData={setData}
                        setRefreshFlag={setRefreshFlag}
                        onGazetteCommitted={handleGazetteCommitted}
                    />
                </>
            ) : (
                <div className="flex overflow-x-auto whitespace-nowrap mb-3 gap-2 pb-1">
                    <div className="px-2 py-1 cursor-pointer rounded-lg inline-block h-10 flex items-center">
                        No gazettes available for <strong>{selectedPresident.name}</strong>.
                    </div>
                    <AddGazette
                        onAdd={({ gazetteNumber, gazetteDate, gazetteType, transactions, adds, moves, terminates }) => {
                            const newGazette = {
                                number: gazetteNumber,
                                date: gazetteDate,
                                gazette_format: gazetteType,
                                ministers: null,
                                transactions: gazetteType === "initial" ? transactions : undefined,
                                adds: gazetteType === "amendment" ? adds || [] : [],
                                moves: gazetteType === "amendment" ? moves || [] : [],
                                terminates: gazetteType === "amendment" ? terminates || [] : [],
                            };

                            const updatedData = JSON.parse(JSON.stringify(data));
                            updatedData.presidents[selectedPresidentIndex].gazettes.push(newGazette);
                            const newGazetteIndex = updatedData.presidents[selectedPresidentIndex].gazettes.length - 1;

                            setData(updatedData);

                            setGazetteWarnings(prev => ({
                                ...prev,
                                [selectedPresidentIndex]: [
                                    ...(prev[selectedPresidentIndex] || []),
                                    false,
                                ],
                            }));

                            setSelectedGazetteIndex(newGazetteIndex);
                        }}
                    />
                </div>
            )}
        </div>
    );
}
