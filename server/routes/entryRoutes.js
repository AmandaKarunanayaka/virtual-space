const express = require("express");
const router = express.Router();
const adminAuth = require("../middleware/adminAuth");
const {
  upsertEntry,
  getEntryByDate,
  markAsRead,
  getAllEntries,
  deleteEntry,
  adminLogin,
} = require("../controllers/entryController");

// Admin authentication endpoint
router.post("/admin/login", adminLogin);

// Public routes for front-end journal view
router.get("/", getAllEntries);
router.get("/:date", getEntryByDate);
router.post("/:date/read", markAsRead);

// Protected routes (Admin only)
router.post("/", adminAuth, upsertEntry);
router.delete("/:id", adminAuth, deleteEntry);

module.exports = router;
