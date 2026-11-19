
const Vehicle = require("../models/Vehicle");
const Transaction = require("../models/Transaction");

const tollRates = {
  Bike: 30,
  Car: 100,
  Bus: 150,
  Truck: 200
};

// Create Transaction
exports.createTransaction = async (req, res) => {
  try {
    const { vehicleNumber, paymentStatus } = req.body;

    if (!vehicleNumber) {
      return res.status(400).json({
        success: false,
        message: "Vehicle number is required"
      });
    }

    const vehicle = await Vehicle.findOne({
      vehicleNumber: vehicleNumber.toUpperCase().trim()
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not registered"
      });
    }

    const allowedStatuses = ["Pending", "Success", "Failed"];
    const selectedStatus = paymentStatus || "Pending";

    if (!allowedStatuses.includes(selectedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status"
      });
    }

    // Prevent duplicate pending transactions within 5 minutes
    const existingTransaction = await Transaction.findOne({
      vehicleNumber: vehicle.vehicleNumber,
      paymentStatus: "Pending",
      createdAt: {
        $gte: new Date(Date.now() - 5 * 60 * 1000)
      }
    });

    if (existingTransaction) {
      return res.status(200).json({
        success: true,
        message: "Recent pending transaction already exists",
        transaction: existingTransaction
      });
    }

    const transaction = await Transaction.create({
      vehicleNumber: vehicle.vehicleNumber,
      vehicleType: vehicle.vehicleType,
      tollAmount: tollRates[vehicle.vehicleType],
      paymentStatus: selectedStatus,
      gateStatus: "CLOSED"
    });

    res.status(201).json({
      success: true,
      message: "Toll transaction created successfully",
      transaction
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Transactions
exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({
      createdAt: -1
    });

    res.json({
      success: true,
      transactions
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Payment Status and Automatic Gate Control
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    const allowedStatuses = ["Pending", "Success", "Failed"];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status"
      });
    }

    const gateStatus =
      paymentStatus === "Success" ? "OPEN" : "CLOSED";

    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      {
        paymentStatus,
        gateStatus
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found"
      });
    }

    res.json({
      success: true,
      message: `Payment ${paymentStatus}. Gate ${gateStatus}.`,
      transaction
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
