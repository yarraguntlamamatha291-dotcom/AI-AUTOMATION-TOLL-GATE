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
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);