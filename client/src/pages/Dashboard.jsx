import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
    getTodayMedicines,
    getDailySummary
} from "../services/medicineService";

import {
    HeartPulse,
    LayoutDashboard,
    History,
    Plus,
    Clock,
    CheckCircle2,
    Pill,
    LogOut,
    Search,
    RefreshCw
} from "lucide-react";

import "./Dashboard.css";

const API_URL = `${
    (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "")
}/api/medicines`;

function Dashboard() {
    const navigate = useNavigate();

    const [medicines, setMedicines] = useState([]);

    const [summary, setSummary] = useState({
        total: 0,
        taken: 0,
        pending: 0,
        progress: "0%"
    });

    const [activeFilter, setActiveFilter] = useState("All");
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState("earliest");

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [processingId, setProcessingId] = useState(null);

    const user = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    const fetchDashboardData = async (showLoader = false) => {
        try {
            if (showLoader) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError("");

            const [medicineData, summaryData] = await Promise.all([
                getTodayMedicines(),
                getDailySummary()
            ]);

            setMedicines(
                Array.isArray(medicineData)
                    ? medicineData
                    : medicineData.medicines || []
            );

            setSummary(summaryData);

        } catch (error) {
            console.error("Dashboard Error:", error);
            setError(error.message || "Unable to load dashboard data.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDashboardData(true);

        const interval = setInterval(() => {
            fetchDashboardData(false);
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    const getStatus = (medicine) => {
        return medicine.reminderStatus || medicine.status;
    };

    const filters = [
        "All",
        "Upcoming",
        "Due Now",
        "Missed",
        "Taken"
    ];

    const getFilterCount = (filter) => {
        if (filter === "All") {
            return medicines.length;
        }

        return medicines.filter(
            medicine => getStatus(medicine) === filter
        ).length;
    };

    const filteredMedicines = medicines
        .filter(medicine => {
            const status = getStatus(medicine);

            const matchesFilter =
                activeFilter === "All" || status === activeFilter;

            const matchesSearch =
                medicine.medicineName
                    ?.toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                medicine.dosage
                    ?.toLowerCase()
                    .includes(searchTerm.toLowerCase());

            return matchesFilter && matchesSearch;
        })
        .sort((a, b) => {
            const comparison = a.time.localeCompare(b.time);

            return sortOrder === "earliest"
                ? comparison
                : -comparison;
        });

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
    };

    const handleMarkTaken = async (medicineId) => {
        if (processingId) return;

        try {
            setProcessingId(medicineId);

            const response = await fetch(
                `${API_URL}/${medicineId}/taken`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update medicine."
                );
            }

            await fetchDashboardData();

        } catch (error) {
            alert(error.message);
        } finally {
            setProcessingId(null);
        }
    };

    const handleDeleteMedicine = async (medicineId) => {
        if (processingId) return;

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this medicine?"
        );

        if (!confirmDelete) return;

        try {
            setProcessingId(medicineId);

            const response = await fetch(
                `${API_URL}/${medicineId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to delete medicine."
                );
            }

            await fetchDashboardData();

        } catch (error) {
            alert(error.message);
        } finally {
            setProcessingId(null);
        }
    };

    const filterStyle = (filter) => ({
        padding: "10px 18px",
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
        cursor: "pointer",
        fontSize: "13px",
        whiteSpace: "nowrap"
    });

    return (
        <div className="dashboard-container">

            <aside className="dashboard-sidebar">

                <div className="dashboard-logo">
                    <HeartPulse size={28} />
                    <span>DoseNest</span>
                </div>

                <nav className="sidebar-nav">

                    <button className="nav-item active">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => navigate("/history")}
                    >
                        <History size={19} />
                        Medicine History
                    </button>

                </nav>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={19} />
                    Logout
                </button>

            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">

                    <div>
                        <p className="dashboard-date">
                            YOUR DAILY HEALTH SPACE
                        </p>

                        <h1>
                            Good day, {user.name || "there"}!
                        </h1>

                        <p className="dashboard-subtitle">
                            Let's keep your medication routine on track.
                        </p>
                    </div>

                    <button
                        className="add-medicine-button"
                        onClick={() => navigate("/medicines/add")}
                    >
                        <Plus size={19} />
                        Add Medicine
                    </button>

                </header>

                {error && (
                    <div style={{
                        padding: "14px",
                        marginBottom: "20px",
                        borderRadius: "10px",
                        background: "#FDECEC",
                        color: "#B42318",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "12px"
                    }}>
                        <span>{error}</span>

                        <button
                            onClick={() => fetchDashboardData(true)}
                            style={{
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

                <section className="summary-grid">

                    <div className="summary-card">
                        <div className="summary-icon lavender">
                            <Pill size={22} />
                        </div>

                        <p>Total Medicines</p>
                        <h2>{summary.total || 0}</h2>
                    </div>

                    <div className="summary-card">
                        <div className="summary-icon green">
                            <CheckCircle2 size={22} />
                        </div>

                        <p>Completed</p>
                        <h2>{summary.taken || 0}</h2>
                    </div>

                    <div className="summary-card">
                        <div className="summary-icon amber">
                            <Clock size={22} />
                        </div>

                        <p>Remaining</p>
                        <h2>{summary.pending || 0}</h2>
                    </div>

                </section>

                <section className="progress-section">

                    <div className="section-heading">

                        <div>
                            <h2>Today's Progress</h2>

                            <p>
                                Your medication routine at a glance.
                            </p>
                        </div>

                        <span>
                            {summary.progress || "0%"}
                        </span>

                    </div>

                    <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{
                                width: summary.progress || "0%"
                            }}
                        ></div>
                    </div>

                </section>

                <section className="medicines-section">

                    <div className="section-heading">

                        <div>
                            <h2>Today's Schedule</h2>

                            <p>
                                Stay on track with your daily medication routine.
                            </p>
                        </div>

                        <button
                            onClick={() => fetchDashboardData(true)}
                            disabled={loading || refreshing}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "7px",
                                padding: "10px 15px",
                                border: "1px solid #E5DCE9",
                                borderRadius: "10px",
                                background: "#FFFFFF",
                                color: "#65446E",
                                cursor: "pointer",
                                fontWeight: "600"
                            }}
                        >
                            <RefreshCw size={16} />
                            {refreshing ? "Refreshing..." : "Refresh"}
                        </button>

                    </div>

                    <div style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "12px",
                        margin: "22px 0"
                    }}>

                        <div style={{
                            flex: "1",
                            minWidth: "220px",
                            position: "relative"
                        }}>
                            <Search
                                size={18}
                                style={{
                                    position: "absolute",
                                    left: "13px",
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
                                    borderRadius: "10px",
                                    outlineColor: "#65446E"
                                }}
                            />
                        </div>

                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            style={{
                                padding: "10px 14px",
                                border: "1px solid #E5DCE9",
                                borderRadius: "10px",
                                color: "#65446E",
                                background: "#FFFFFF",
                                cursor: "pointer"
                            }}
                        >
                            <option value="earliest">
                                Earliest First
                            </option>

                            <option value="latest">
                                Latest First
                            </option>
                        </select>

                    </div>

                    <div
                        className="medicine-filters"
                        style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "10px",
                            margin: "22px 0"
                        }}
                    >

                        {filters.map((filter) => (

                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                style={filterStyle(filter)}
                            >
                                {filter} ({getFilterCount(filter)})
                            </button>

                        ))}

                    </div>

                    {loading ? (

                        <div className="empty-state">
                            <p>Loading your medicines...</p>
                        </div>

                    ) : filteredMedicines.length === 0 ? (

                        <div className="empty-state">

                            <div className="empty-icon">
                                <Pill size={30} />
                            </div>

                            <h3>
                                {medicines.length === 0
                                    ? "No medicines scheduled yet"
                                    : searchTerm
                                        ? "No matching medicines found"
                                        : `No ${activeFilter.toLowerCase()} medicines`}
                            </h3>

                            <p>
                                {medicines.length === 0
                                    ? "Add your medicines to start building your daily schedule."
                                    : "Try changing your search or filter."}
                            </p>

                            {medicines.length === 0 && (
                                <button
                                    className="empty-add-button"
                                    onClick={() => navigate("/medicines/add")}
                                >
                                    <Plus size={18} />
                                    Add Your First Medicine
                                </button>
                            )}

                        </div>

                    ) : (

                        <div className="medicine-list">

                            {filteredMedicines.map((medicine) => {

                                const status = getStatus(medicine);
                                const isProcessing = processingId === medicine._id;

                                return (

                                    <div
                                        className={`medicine-item timeline-item ${status.toLowerCase().replace(" ", "-")}`}
                                        key={medicine._id}
                                    >

                                        <div className="timeline-indicator">
                                            <div className="timeline-dot"></div>
                                            <div className="timeline-line"></div>
                                        </div>

                                        <div className="medicine-item-icon">
                                            <Pill size={22} />
                                        </div>

                                        <div className="medicine-item-details">
                                            <h3>{medicine.medicineName}</h3>
                                            <p>{medicine.dosage}</p>
                                        </div>

                                        <div className="medicine-item-time">
                                            <Clock size={15} />
                                            {medicine.time}
                                        </div>

                                        <span
                                            className={`medicine-status ${status.toLowerCase().replace(" ", "-")}`}
                                        >
                                            {status}
                                        </span>

                                        {medicine.status !== "Taken" && (

                                            <button
                                                className="mark-taken-button"
                                                onClick={() => handleMarkTaken(medicine._id)}
                                                disabled={!!processingId}
                                            >
                                                {isProcessing
                                                    ? "Updating..."
                                                    : "Mark as Taken"}
                                            </button>

                                        )}

                                        <button
                                            className="edit-medicine-button"
                                            onClick={() => navigate(`/medicines/edit/${medicine._id}`)}
                                            disabled={!!processingId}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-medicine-button"
                                            onClick={() => handleDeleteMedicine(medicine._id)}
                                            disabled={!!processingId}
                                        >
                                            {isProcessing ? "Please wait..." : "Delete"}
                                        </button>

                                    </div>

                                );
                            })}

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default Dashboard;