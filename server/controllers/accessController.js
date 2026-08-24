const Access = require("../models/access");
const jwt = require("jsonwebtoken");

const createAccess = async (req, res) => {
  try {
    const { anniversary, firstMet } = req.body;

    const access = await Access.create({
      anniversary,
      firstMet,
    });

    res.status(201).json({
      success: true,
      data: access,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const loginAccess = async (req, res) => {
  try {
    const { anniversary, firstMet } = req.body;

    const access = await Access.findOne({
      anniversary,
      firstMet,
    });

    if (!access) {
      return res.status(401).json({
        success: false,
        message: "Those dates don't seem right 🥺",
      });
    }

    const token = jwt.sign(
      { authenticated: true },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      success: true,
      message: "Welcome home ❤️",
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
  createAccess,
  loginAccess,
};