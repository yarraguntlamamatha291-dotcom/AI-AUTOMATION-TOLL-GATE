
const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    vehicleType: {
      type: String,
      enum: ["Bike", "Car", "Bus", "Truck"],
      required: true
    },

    ownerName: {
      type: String,
      default: "Unknown"
    },

    // RFID identification
    rfidTagId: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
      default: undefined
    },

    rfidEnabled: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vehicle", vehicleSchema);
