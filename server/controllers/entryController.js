const Entry = require("../models/entry");
const jwt = require("jsonwebtoken");

// Upsert (Create or Update) Entry
const upsertEntry = async (req, res) => {
  try {
    const { date, title, subtitle, content, images } = req.body;

    if (!date || !content) {
      return res.status(400).json({
        success: false,
        message: "Date and journal content are required",
      });
    }

    const entry = await Entry.findOneAndUpdate(
      { date },
      {
        date,
        title: title || "My Dearest Love,",
        subtitle: subtitle || "A LITTLE NOTE FOR YOU",
        content,
        images: Array.isArray(images) ? images : [],
      },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Journal entry saved successfully ❤️",
      data: entry,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Entry by Date (with optional markRead trigger)
const getEntryByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const { markRead } = req.query;

    const entry = await Entry.findOne({ date });

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: "No entry found for this date",
      });
    }

    if (markRead === "true" && !entry.isRead) {
      entry.isRead = true;
      entry.readAt = new Date();
      await entry.save();
    }

    res.status(200).json({
      success: true,
      data: entry,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Explicitly Mark Entry as Read
const markAsRead = async (req, res) => {
  try {
    const { date } = req.params;

    const entry = await Entry.findOneAndUpdate(
      { date },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: "Entry not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Marked as read ❤️",
      data: entry,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Entries (For Admin Dashboard & Calendar Badges)
const getAllEntries = async (req, res) => {
  try {
    const entries = await Entry.find().sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: entries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Entry by ID
const deleteEntry = async (req, res) => {
  try {
    const { id } = req.params;

    await Entry.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Entry deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin Login with Passcode PIN
const adminLogin = async (req, res) => {
  try {
    const { passcode } = req.body;
    const adminPin = process.env.ADMIN_PIN || "7777";

    if (passcode !== adminPin) {
      return res.status(401).json({
        success: false,
        message: "Incorrect admin passcode 🔒",
      });
    }

    const token = jwt.sign(
      { isAdmin: true },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(200).json({
      success: true,
      message: "Admin authenticated successfully ❤️",
      token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  upsertEntry,
  getEntryByDate,
  markAsRead,
  getAllEntries,
  deleteEntry,
  adminLogin,
};
