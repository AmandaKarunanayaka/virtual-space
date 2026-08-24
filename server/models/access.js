const mongoose = require("mongoose");

const accessSchema = new mongoose.Schema(
  {
    anniversary: {
      type: String,
      required: true,
    },

    firstMet: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Access =
  mongoose.models.Access || mongoose.model("Access", accessSchema);

module.exports = Access;