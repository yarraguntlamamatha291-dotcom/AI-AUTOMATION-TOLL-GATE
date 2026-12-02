
const mongoose = require("mongoose");

const tollPlazaSchema = new mongoose.Schema(
  {
    plazaName: {
      type: String,
      required: true,
      trim: true
    },

    plazaCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    numberOfLanes: {
      type: Number,
      default: 2,
      min: 1
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("TollPlaza", tollPlazaSchema);
