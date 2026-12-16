const BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = `${BASE_URL}/api/medicines`;

const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`
});

const getTimezone = () => {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
};

const getTodayUrl = (endpoint) => {
    const timezone = encodeURIComponent(getTimezone());

    return `${API_URL}/${endpoint}?timeZone=${timezone}`;
};

export const getTodayMedicines = async () => {
    const response = await fetch(getTodayUrl("today"), {
        headers: getHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch medicines");
    }

    return data;
};

export const getDailySummary = async () => {
    const response = await fetch(getTodayUrl("summary"), {
        headers: getHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch summary");
    }

    return data;
};