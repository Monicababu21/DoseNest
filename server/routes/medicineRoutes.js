const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addMedicine,
    getMedicines,
    updateMedicine,
    deleteMedicine,
    markMedicineTaken,
    getTodayMedicines,
    getMedicineById,
    getDailySummary,
    getMedicineHistory
} = require("../controllers/medicineController");

router.post("/", protect, addMedicine);
router.get("/", protect, getMedicines);
router.get("/today", protect, getTodayMedicines);
router.get("/summary", protect, getDailySummary);
router.get("/history", protect, getMedicineHistory);
router.get("/:id", protect, getMedicineById);
router.put("/:id", protect, updateMedicine);
router.delete("/:id", protect, deleteMedicine);
router.patch("/:id/taken", protect, markMedicineTaken);


module.exports = router;