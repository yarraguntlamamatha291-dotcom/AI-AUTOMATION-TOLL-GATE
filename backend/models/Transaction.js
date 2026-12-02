
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    vehicleNumber: {
      type: String,
      required: true
    },

    vehicleType: {
      type: String,
      required: true
    },

    tollAmount: {
      type: Number,
      required: true
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Success", "Failed"],
      default: "Pending"
    },

    gateStatus: {
      type: String,
      enum: ["OPEN", "CLOSED"],
      default: "CLOSED"
    },

    transactionType: {
      type: String,
      enum: ["RFID", "AI Detection", "Manual"],
      default: "Manual"
    },

    rfidTagId: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
