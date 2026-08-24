const express = require("express");
const router = express.Router();

const {
  createAccess,
  loginAccess,
} = require("../controllers/accessController");

router.post("/", createAccess);
router.post("/login", loginAccess);

module.exports = router;