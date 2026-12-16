import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, HeartPulse, Plus } from "lucide-react";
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

function AddMedicine() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        medicineName: "",
        dosage: "",
        date: "",
        time: "",
        notes: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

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

        const today = getLocalDate();

        if (formData.date < today) {
            return "You cannot schedule a medicine for a past date.";
        }

        if (formData.date === today) {
            const selectedDateTime = new Date(
                `${formData.date}T${formData.time}`
            );

            if (selectedDateTime <= new Date()) {
                return "Please select a future time.";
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

        setLoading(true);
        setError("");

        try {
            const response = await fetch(API_URL, {
                method: "POST",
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
            });

            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Unable to add medicine.");
            }

            alert("Medicine added successfully!");
            navigate("/dashboard");

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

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
                    <span>YOUR MEDICATION ROUTINE</span>
                    <h1>Add a Medicine</h1>
                    <p>Keep your medication schedule organized in one place.</p>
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
                            placeholder="Enter medicine name"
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
                            placeholder="Example: 1 tablet"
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
                            placeholder="Add any notes about this medicine"
                            value={formData.notes}
                            onChange={handleChange}
                            rows="4"
                            maxLength="500"
                        />
                    </div>

                    <button
                        type="submit"
                        className="save-medicine-button"
                        disabled={loading}
                    >
                        <Plus size={19} />
                        {loading ? "Saving..." : "Save Medicine"}
                    </button>

                </form>

            </main>

        </div>
    );
}

export default AddMedicine;