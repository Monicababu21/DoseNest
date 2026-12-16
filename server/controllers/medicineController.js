const mongoose = require("mongoose");
const Medicine = require("../models/Medicine");

const DEFAULT_TIMEZONE = "Asia/Kolkata";

const getUserTimezone = (req) => {
    const timezone = req.query.timeZone || DEFAULT_TIMEZONE;

    try {
        new Intl.DateTimeFormat("en-US", {
            timeZone: timezone
        });

        return timezone;
    } catch {
        return DEFAULT_TIMEZONE;
    }
};

const getLocalDate = (timezone) => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = {};

    parts.forEach(part => {
        values[part.type] = part.value;
    });

    return `${values.year}-${values.month}-${values.day}`;
};

const getLocalTime = (timezone) => {
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    }).format(new Date());
};

const getDateString = (date) => {
    return new Date(date).toISOString().slice(0, 10);
};

const validateMedicine = (data) => {
    const { medicineName, dosage, date, time, notes } = data;

    if (!medicineName || !dosage || !date || !time) {
        return "Please fill all required fields.";
    }

    if (
        typeof medicineName !== "string" ||
        typeof dosage !== "string" ||
        typeof date !== "string" ||
        typeof time !== "string"
    ) {
        return "Invalid medicine details.";
    }

    if (!medicineName.trim() || !dosage.trim()) {
        return "Medicine name and dosage cannot be empty.";
    }

    if (medicineName.trim().length > 100) {
        return "Medicine name must not exceed 100 characters.";
    }

    if (dosage.trim().length > 50) {
        return "Dosage must not exceed 50 characters.";
    }

    if (notes !== undefined && typeof notes !== "string") {
        return "Invalid notes.";
    }

    if (notes && notes.length > 500) {
        return "Notes must not exceed 500 characters.";
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return "Please provide a valid date.";
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        return "Please provide a valid date.";
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        return "Please provide a valid time.";
    }

    return null;
};

const getReminderStatus = (medicine, timezone) => {
    if (medicine.status === "Taken") {
        return "Taken";
    }

    const today = getLocalDate(timezone);
    const medicineDate = getDateString(medicine.date);

    if (medicineDate < today) {
        return "Missed";
    }

    if (medicineDate > today) {
        return "Upcoming";
    }

    const currentTime = getLocalTime(timezone);

    const [currentHours, currentMinutes] = currentTime
        .split(":")
        .map(Number);

    const [scheduledHours, scheduledMinutes] = medicine.time
        .split(":")
        .map(Number);

    const currentTotal = currentHours * 60 + currentMinutes;
    const scheduledTotal = scheduledHours * 60 + scheduledMinutes;

    const difference = scheduledTotal - currentTotal;

    if (difference > 0) {
        return "Upcoming";
    }

    if (difference === 0) {
        return "Due Now";
    }

    return "Missed";
};


const getMedicinesForDate = async (userId, date) => {
    const startOfDay = new Date(`${date}T00:00:00.000Z`);

    const endOfDay = new Date(startOfDay);
    endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

    return Medicine.find({
        user: userId,
        date: {
            $gte: startOfDay,
            $lt: endOfDay
        }
    });
};

const addMedicine = async (req, res) => {
    try {
        const validationError = validateMedicine(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const {
            medicineName,
            dosage,
            date,
            time,
            notes
        } = req.body;

        const medicine = await Medicine.create({
            medicineName: medicineName.trim(),
            dosage: dosage.trim(),
            date: new Date(`${date}T00:00:00.000Z`),
            time,
            notes: notes ? notes.trim() : "",
            user: req.user.id
        });

        res.status(201).json({
            message: "Medicine added successfully",
            medicine
        });

    } catch (error) {
        console.error("Add Medicine Error:", error);

        res.status(500).json({
            message: "Unable to add medicine."
        });
    }
};

const getMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.find({
            user: req.user.id
        }).sort({ date: 1, time: 1 });

        res.status(200).json({
            count: medicines.length,
            medicines
        });

    } catch (error) {
        console.error("Get Medicines Error:", error);

        res.status(500).json({
            message: "Unable to fetch medicines."
        });
    }
};

const getMedicineById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid medicine ID."
            });
        }

        const medicine = await Medicine.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found."
            });
        }

        res.status(200).json({
            medicine
        });

    } catch (error) {
        console.error("Get Medicine Error:", error);

        res.status(500).json({
            message: "Unable to fetch medicine."
        });
    }
};

const getTodayMedicines = async (req, res) => {
    try {
        const timezone = getUserTimezone(req);
        const today = getLocalDate(timezone);

        const medicines = await getMedicinesForDate(
            req.user.id,
            today
        );

        const medicinesWithStatus = medicines
            .map(medicine => ({
                ...medicine.toObject(),
                reminderStatus: getReminderStatus(medicine, timezone)
            }))
            .sort((a, b) => a.time.localeCompare(b.time));

        res.status(200).json({
            count: medicinesWithStatus.length,
            medicines: medicinesWithStatus
        });

    } catch (error) {
        console.error("Today's Medicines Error:", error);

        res.status(500).json({
            message: "Unable to fetch today's medicines."
        });
    }
};

const getDailySummary = async (req, res) => {
    try {
        const timezone = getUserTimezone(req);
        const today = getLocalDate(timezone);

        const medicines = await getMedicinesForDate(
            req.user.id,
            today
        );

        const total = medicines.length;

        const taken = medicines.filter(
            medicine => medicine.status === "Taken"
        ).length;

        const pending = total - taken;

        const progress = total === 0
            ? 0
            : Math.round((taken / total) * 100);

        res.status(200).json({
            total,
            taken,
            pending,
            progress: `${progress}%`
        });

    } catch (error) {
        console.error("Daily Summary Error:", error);

        res.status(500).json({
            message: "Unable to fetch daily summary."
        });
    }
};

const getMedicineHistory = async (req, res) => {
    try {
        const timezone = getUserTimezone(req);
        const today = getLocalDate(timezone);

        const startOfToday = new Date(
            `${today}T00:00:00.000Z`
        );

        const medicines = await Medicine.find({
            user: req.user.id,
            date: {
                $lt: startOfToday
            }
        }).sort({ date: -1, time: -1 });

        const history = medicines.map(medicine => ({
            ...medicine.toObject(),
            reminderStatus:
                medicine.status === "Taken" ? "Taken" : "Missed"
        }));

        res.status(200).json({
            count: history.length,
            medicines: history
        });

    } catch (error) {
        console.error("Medicine History Error:", error);

        res.status(500).json({
            message: "Unable to fetch medicine history."
        });
    }
};

const updateMedicine = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid medicine ID."
            });
        }

        const validationError = validateMedicine(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const {
            medicineName,
            dosage,
            date,
            time,
            notes
        } = req.body;

        const medicine = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                medicineName: medicineName.trim(),
                dosage: dosage.trim(),
                date: new Date(`${date}T00:00:00.000Z`),
                time,
                notes: notes ? notes.trim() : ""
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found."
            });
        }

        res.status(200).json({
            message: "Medicine updated successfully",
            medicine
        });

    } catch (error) {
        console.error("Update Medicine Error:", error);

        res.status(500).json({
            message: "Unable to update medicine."
        });
    }
};

const deleteMedicine = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid medicine ID."
            });
        }

        const medicine = await Medicine.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found."
            });
        }

        res.status(200).json({
            message: "Medicine deleted successfully"
        });

    } catch (error) {
        console.error("Delete Medicine Error:", error);

        res.status(500).json({
            message: "Unable to delete medicine."
        });
    }
};

const markMedicineTaken = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid medicine ID."
            });
        }

        const medicine = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                status: "Taken"
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found."
            });
        }

        res.status(200).json({
            message: "Medicine marked as taken",
            medicine
        });

    } catch (error) {
        console.error("Mark Medicine Taken Error:", error);

        res.status(500).json({
            message: "Unable to update medicine status."
        });
    }
};

module.exports = {
    addMedicine,
    getMedicines,
    updateMedicine,
    deleteMedicine,
    markMedicineTaken,
    getTodayMedicines,
    getMedicineById,
    getDailySummary,
    getMedicineHistory
};