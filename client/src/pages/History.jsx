import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
    HeartPulse,
    ArrowLeft,
    History as HistoryIcon,
    Pill,
    CalendarDays,
    Clock,
    Search,
    RefreshCw
} from "lucide-react";

import "./History.css";
const API_URL = `${
    (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "")
}/api/medicines`;

`${API_URL}/history`

function History() {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [activeFilter, setActiveFilter] = useState("All");
    const [selectedDate, setSelectedDate] = useState("");
    const [sortOrder, setSortOrder] = useState("newest");

    const getTimezone = () => {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
    };

    const fetchHistory = async (showLoader = false) => {
        try {
            if (showLoader) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError("");

            const timezone = encodeURIComponent(getTimezone());

            const response = await fetch(
                `${API_URL}?timeZone=${timezone}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch history");
            }

            setMedicines(data.medicines || []);

        } catch (error) {
            console.error("History Error:", error);
            setError(error.message || "Unable to load medicine history.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchHistory(true);
    }, []);

    const getStatus = (medicine) => {
        return medicine.reminderStatus || medicine.status || "Unknown";
    };

    const getDateValue = (date) => {
        if (!date) return "";

        return String(date).slice(0, 10);
    };

    const formatDate = (date) => {
        const dateValue = getDateValue(date);

        if (!dateValue) return "Date unavailable";

        const [year, month, day] = dateValue.split("-").map(Number);

        return new Date(year, month - 1, day).toLocaleDateString(
            undefined,
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    };

    const filters = ["All", "Taken", "Missed"];

    const filteredMedicines = medicines
        .filter((medicine) => {
            const matchesSearch =
                medicine.medicineName
                    ?.toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                medicine.dosage
                    ?.toLowerCase()
                    .includes(searchTerm.toLowerCase());

            const status = getStatus(medicine);

            const matchesFilter =
                activeFilter === "All" || status === activeFilter;

            const matchesDate =
                !selectedDate ||
                getDateValue(medicine.date) === selectedDate;

            return matchesSearch && matchesFilter && matchesDate;
        })
        .sort((a, b) => {
            const comparison =
                new Date(a.date).getTime() - new Date(b.date).getTime();

            if (comparison === 0) {
                return a.time.localeCompare(b.time);
            }

            return sortOrder === "newest"
                ? -comparison
                : comparison;
        });

    const getFilterCount = (filter) => {
        if (filter === "All") return medicines.length;

        return medicines.filter(
            medicine => getStatus(medicine) === filter
        ).length;
    };

    return (
        <div className="history-page">

            <header className="history-header">

                <Link to="/dashboard" className="history-back">
                    <ArrowLeft size={18} />
                    Dashboard
                </Link>

                <div className="history-logo">
                    <HeartPulse size={25} />
                    DoseNest
                </div>

            </header>

            <main className="history-container">

                <div className="history-heading">
                    <span>YOUR MEDICATION RECORDS</span>
                    <h1>Medicine History</h1>
                    <p>
                        Review your previous medication schedule and status.
                    </p>
                </div>

                <div className="history-card">

                    <div className="history-card-heading">

                        <div className="history-title-icon">
                            <HistoryIcon size={21} />
                        </div>

                        <div>
                            <h2>Past Medicines</h2>
                            <p>
                                Your previous medication entries.
                            </p>
                        </div>

                    </div>

                    {error && (
                        <div style={{
                            padding: "12px",
                            margin: "18px 0",
                            background: "#FDECEC",
                            color: "#B42318",
                            borderRadius: "8px"
                        }}>
                            {error}

                            <button
                                onClick={() => fetchHistory(true)}
                                style={{
                                    marginLeft: "12px",
                                    border: "none",
                                    background: "transparent",
                                    color: "#B42318",
                                    fontWeight: "600",
                                    cursor: "pointer"
                                }}
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {!loading && !error && medicines.length > 0 && (

                        <>

                            <div style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "12px",
                                margin: "24px 0"
                            }}>

                                <div style={{
                                    flex: "1",
                                    minWidth: "200px",
                                    position: "relative"
                                }}>

                                    <Search
                                        size={18}
                                        style={{
                                            position: "absolute",
                                            left: "12px",
                                            top: "13px",
                                            color: "#8B7890"
                                        }}
                                    />

                                    <input
                                        type="text"
                                        placeholder="Search medicine or dosage..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        style={{
                                            width: "100%",
                                            boxSizing: "border-box",
                                            padding: "12px 12px 12px 40px",
                                            border: "1px solid #E5DCE9",
                                            borderRadius: "9px",
                                            outlineColor: "#65446E"
                                        }}
                                    />

                                </div>

                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    style={{
                                        padding: "10px",
                                        border: "1px solid #E5DCE9",
                                        borderRadius: "9px",
                                        color: "#65446E"
                                    }}
                                />

                                <select
                                    value={sortOrder}
                                    onChange={(e) => setSortOrder(e.target.value)}
                                    style={{
                                        padding: "10px",
                                        border: "1px solid #E5DCE9",
                                        borderRadius: "9px",
                                        color: "#65446E",
                                        background: "#FFFFFF"
                                    }}
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                </select>

                                <button
                                    onClick={() => fetchHistory(true)}
                                    disabled={refreshing || loading}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "7px",
                                        padding: "10px 14px",
                                        border: "1px solid #E5DCE9",
                                        borderRadius: "9px",
                                        background: "#FFFFFF",
                                        color: "#65446E",
                                        cursor: "pointer",
                                        fontWeight: "600"
                                    }}
                                >
                                    <RefreshCw size={16} />
                                    Refresh
                                </button>

                            </div>

                            <div style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "10px",
                                marginBottom: "22px"
                            }}>

                                {filters.map((filter) => (

                                    <button
                                        key={filter}
                                        onClick={() => setActiveFilter(filter)}
                                        style={{
                                            padding: "9px 17px",
                                            borderRadius: "20px",
                                            border: activeFilter === filter
                                                ? "1px solid #65446E"
                                                : "1px solid #E5DCE9",
                                            background: activeFilter === filter
                                                ? "#65446E"
                                                : "#FFFFFF",
                                            color: activeFilter === filter
                                                ? "#FFFFFF"
                                                : "#65446E",
                                            fontWeight: "600",
                                            cursor: "pointer"
                                        }}
                                    >
                                        {filter} ({getFilterCount(filter)})
                                    </button>

                                ))}

                            </div>

                        </>

                    )}

                    {loading ? (

                        <p className="history-message">
                            Loading history...
                        </p>

                    ) : !error && medicines.length === 0 ? (

                        <div className="history-empty">
                            <CalendarDays size={35} />
                            <h3>No history available</h3>
                            <p>
                                Your previous medicine records will appear here.
                            </p>
                        </div>

                    ) : !error && filteredMedicines.length === 0 ? (

                        <div className="history-empty">
                            <Search size={35} />
                            <h3>No matching records found</h3>
                            <p>
                                Try changing your search, date or status filter.
                            </p>

                            <button
                                onClick={() => {
                                    setSearchTerm("");
                                    setSelectedDate("");
                                    setActiveFilter("All");
                                }}
                                style={{
                                    marginTop: "12px",
                                    padding: "10px 18px",
                                    border: "none",
                                    borderRadius: "8px",
                                    background: "#65446E",
                                    color: "#FFFFFF",
                                    cursor: "pointer"
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>

                    ) : !error && (

                        <>

                            <p style={{
                                marginBottom: "18px",
                                color: "#806D85",
                                fontSize: "14px"
                            }}>
                                Showing {filteredMedicines.length} of {medicines.length} records
                            </p>

                            <div className="history-list">

                                {filteredMedicines.map((medicine) => {

                                    const status = getStatus(medicine);

                                    return (

                                        <div
                                            className="history-item"
                                            key={medicine._id}
                                        >

                                            <div className="history-medicine-icon">
                                                <Pill size={22} />
                                            </div>

                                            <div className="history-medicine-details">

                                                <h3>{medicine.medicineName}</h3>

                                                <p>{medicine.dosage}</p>

                                                <div className="history-date">
                                                    <CalendarDays size={14} />
                                                    {formatDate(medicine.date)}
                                                </div>

                                            </div>

                                            <div className="history-time">
                                                <Clock size={14} />
                                                {medicine.time}
                                            </div>

                                            <span className={`history-status ${status.toLowerCase().replace(" ", "-")}`}>
                                                {status}
                                            </span>

                                        </div>

                                    );
                                })}

                            </div>

                        </>

                    )}

                </div>

            </main>

        </div>
    );
}

export default History;