
const Vehicle = require("../models/Vehicle");
const Transaction = require("../models/Transaction");

const tollRates = {
  Bike: 30,
  Car: 100,
  Bus: 150,
  Truck: 200
};

// Create Manual / AI Detection Transaction
exports.createTransaction = async (req, res) => {
  try {
    const {
      vehicleNumber,
      paymentStatus,
      transactionType
    } = req.body;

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
        message: "Recent pending transaction already exists. Duplicate prevented.",
        transaction: existingTransaction
      });
    }

    const selectedType =
      transactionType === "AI Detection"
        ? "AI Detection"
        : "Manual";

    const transaction = await Transaction.create({
      vehicleNumber: vehicle.vehicleNumber,
      vehicleType: vehicle.vehicleType,
      tollAmount: tollRates[vehicle.vehicleType],
      paymentStatus: selectedStatus,
      gateStatus: selectedStatus === "Success" ? "OPEN" : "CLOSED",
      transactionType: selectedType
    });

    res.status(201).json({
      success: true,
      message: `${selectedType} toll transaction created successfully`,
      transaction
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create Toll Transaction Using RFID Scan
exports.createRfidTransaction = async (req, res) => {
  try {
    const { rfidTagId } = req.body;

    if (!rfidTagId) {
      return res.status(400).json({
        success: false,
        message: "RFID tag ID is required"
      });
    }

    const formattedTag = rfidTagId.toUpperCase().trim();

    const vehicle = await Vehicle.findOne({
      rfidTagId: formattedTag,
      rfidEnabled: true
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "No vehicle found for this RFID tag"
      });
    }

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
        message: "Recent pending transaction already exists. Duplicate prevented.",
        vehicle,
        transaction: existingTransaction
      });
    }

    const tollAmount = tollRates[vehicle.vehicleType];

    if (tollAmount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle type"
      });
    }

    const transaction = await Transaction.create({
      vehicleNumber: vehicle.vehicleNumber,
      vehicleType: vehicle.vehicleType,
      tollAmount,
      paymentStatus: "Pending",
      gateStatus: "CLOSED",
      transactionType: "RFID",
      rfidTagId: formattedTag
    });

    res.status(201).json({
      success: true,
      message: "RFID scanned. Toll transaction created successfully.",
      vehicle,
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

// Get RFID Transaction History
exports.getRfidTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      transactionType: "RFID"
    }).sort({
      createdAt: -1
    });

    res.json({
      success: true,
      count: transactions.length,
      transactions
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get AI Detection Transaction History
exports.getAiDetectionTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      transactionType: "AI Detection"
    }).sort({
      createdAt: -1
    });

    res.json({
      success: true,
      count: transactions.length,
      transactions
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Payment Status and Gate Control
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
