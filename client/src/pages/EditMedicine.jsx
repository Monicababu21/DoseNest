import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, HeartPulse, Save } from "lucide-react";
import "./AddMedicine.css";

const API_URL = `${
    (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "")
}/api/medicines`;

function getLocalDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function EditMedicine() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [formData, setFormData] = useState({
        medicineName: "",
        dosage: "",
        date: "",
        time: "",
        notes: ""
    });

    const [originalDateTime, setOriginalDateTime] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchMedicine = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await fetch(
                    `${API_URL}/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login");
                    return;
                }

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to fetch medicine."
                    );
                }

                const medicine = data.medicine || data;

                const medicineDate = medicine.date
                    ? medicine.date.slice(0, 10)
                    : "";

                const medicineTime = medicine.time || "";

                setFormData({
                    medicineName: medicine.medicineName || "",
                    dosage: medicine.dosage || "",
                    date: medicineDate,
                    time: medicineTime,
                    notes: medicine.notes || ""
                });

                setOriginalDateTime(
                    `${medicineDate}T${medicineTime}`
                );

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMedicine();
    }, [id, navigate]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

        setError("");
    };

    const validateForm = () => {
        if (!formData.medicineName.trim()) {
            return "Please enter the medicine name.";
        }

        if (!formData.dosage.trim()) {
            return "Please enter the dosage.";
        }

        if (!formData.date) {
            return "Please select a date.";
        }

        if (!formData.time) {
            return "Please select a time.";
        }

        if (formData.medicineName.trim().length > 100) {
            return "Medicine name must not exceed 100 characters.";
        }

        if (formData.dosage.trim().length > 50) {
            return "Dosage must not exceed 50 characters.";
        }

        if (formData.notes.length > 500) {
            return "Notes must not exceed 500 characters.";
        }

        const selectedDateTime = `${formData.date}T${formData.time}`;
        const today = getLocalDate();

        const isOriginalDateTime =
            selectedDateTime === originalDateTime;

        if (!isOriginalDateTime) {
            if (formData.date < today) {
                return "You cannot change the reminder to a past date.";
            }

            if (formData.date === today) {
                const selectedDate = new Date(selectedDateTime);

                if (selectedDate <= new Date()) {
                    return "Please select a future time.";
                }
            }
        }

        return "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        setSaving(true);
        setError("");

        try {
            const response = await fetch(
                `${API_URL}/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        ...formData,
                        medicineName: formData.medicineName.trim(),
                        dosage: formData.dosage.trim(),
                        notes: formData.notes.trim()
                    })
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update medicine."
                );
            }

            alert("Medicine updated successfully!");
            navigate("/dashboard");

        } catch (error) {
            setError(error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="add-medicine-page">
                <div className="form-loading">
                    Loading medicine details...
                </div>
            </div>
        );
    }

    return (
        <div className="add-medicine-page">

            <header className="add-page-header">

                <Link to="/dashboard" className="back-link">
                    <ArrowLeft size={18} />
                    Back to Dashboard
                </Link>

                <div className="add-page-logo">
                    <HeartPulse size={25} />
                    DoseNest
                </div>

            </header>

            <main className="add-medicine-container">

                <div className="add-page-heading">
                    <span>MANAGE YOUR MEDICATION</span>
                    <h1>Edit Medicine</h1>
                    <p>Update your medicine schedule and details.</p>
                </div>

                <form className="medicine-form" onSubmit={handleSubmit}>

                    {error && (
                        <div className="form-error">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label>Medicine Name</label>

                        <input
                            type="text"
                            name="medicineName"
                            value={formData.medicineName}
                            onChange={handleChange}
                            maxLength="100"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Dosage</label>

                        <input
                            type="text"
                            name="dosage"
                            value={formData.dosage}
                            onChange={handleChange}
                            maxLength="50"
                            required
                        />
                    </div>

                    <div className="form-row">

                        <div className="form-group">
                            <label>Date</label>

                            <input
                                type="date"
                                name="date"
                                value={formData.date}
                                min={getLocalDate()}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Time</label>

                            <input
                                type="time"
                                name="time"
                                value={formData.time}
                                onChange={handleChange}
                                required
                            />
                        </div>

                    </div>

                    <div className="form-group">
                        <label>Notes (Optional)</label>

                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows="4"
                            maxLength="500"
                        />
                    </div>

                    <button
                        type="submit"
                        className="save-medicine-button"
                        disabled={saving}
                    >
                        <Save size={18} />
                        {saving ? "Updating..." : "Update Medicine"}
                    </button>

                </form>

            </main>

        </div>
    );
}

export default EditMedicine;