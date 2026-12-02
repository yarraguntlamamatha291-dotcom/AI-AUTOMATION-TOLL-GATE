
const Vehicle = require("../models/Vehicle");

// Register vehicle
exports.registerVehicle = async (req, res) => {
  try {
    const { vehicleNumber, vehicleType, ownerName } = req.body;

    if (!vehicleNumber || !vehicleType) {
      return res.status(400).json({
        success: false,
        message: "Vehicle number and type are required"
      });
    }

    const vehicle = await Vehicle.create({
      vehicleNumber: vehicleNumber.toUpperCase().trim(),
      vehicleType,
      ownerName: ownerName || "Unknown"
    });

    return res.status(201).json({
      success: true,
      message: "Vehicle registered successfully",
      vehicle
    });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message: error.code === 11000
        ? "Vehicle already registered"
        : error.message
    });
  }
};

// Get all vehicles
exports.getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });

    return res.json({
      success: true,
      vehicles
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Find or register vehicle
exports.findOrRegisterVehicle = async (req, res) => {
  try {
    const { vehicleNumber, vehicleType } = req.body;

    if (!vehicleNumber) {
      return res.status(400).json({
        success: false,
        message: "Vehicle number is required"
      });
    }

    const number = vehicleNumber.toUpperCase().trim();
    const plateRegex = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$/;

    if (!plateRegex.test(number)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Indian vehicle number plate"
      });
    }

    let vehicle = await Vehicle.findOne({
      vehicleNumber: number
    });

    if (!vehicle) {
      vehicle = await Vehicle.create({
        vehicleNumber: number,
        vehicleType: vehicleType || "Car",
        ownerName: "Unknown"
      });
    }

    return res.json({
      success: true,
      message: "Vehicle found or registered successfully",
      vehicle
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Register RFID tag for a vehicle
exports.assignRfidTag = async (req, res) => {
  try {
    const { vehicleNumber, rfidTagId } = req.body;

    if (!vehicleNumber || !rfidTagId) {
      return res.status(400).json({
        success: false,
        message: "Vehicle number and RFID tag ID are required"
      });
    }

    const number = vehicleNumber.toUpperCase().trim();
    const tag = rfidTagId.toUpperCase().trim();

    const vehicle = await Vehicle.findOne({
      vehicleNumber: number
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found. Register the vehicle first."
      });
    }

    const existingTag = await Vehicle.findOne({
      rfidTagId: tag,
      _id: { $ne: vehicle._id }
    });

    if (existingTag) {
      return res.status(409).json({
        success: false,
        message: "This RFID tag is already assigned to another vehicle."
      });
    }

    vehicle.rfidTagId = tag;
    vehicle.rfidEnabled = true;

    await vehicle.save();

    return res.json({
      success: true,
      message: "RFID tag registered successfully",
      vehicle
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Simulate RFID scan
exports.simulateRfidScan = async (req, res) => {
  try {
    const { rfidTagId } = req.body;

    if (!rfidTagId) {
      return res.status(400).json({
        success: false,
        message: "RFID tag ID is required"
      });
    }

    const tag = rfidTagId.toUpperCase().trim();

    const vehicle = await Vehicle.findOne({
      rfidTagId: tag,
      rfidEnabled: true
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "RFID tag not recognized."
      });
    }

    return res.json({
      success: true,
      message: "RFID vehicle identified successfully",
      vehicle: {
        vehicleNumber: vehicle.vehicleNumber,
        vehicleType: vehicle.vehicleType,
        ownerName: vehicle.ownerName,
        rfidTagId: vehicle.rfidTagId
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update vehicle
exports.updateVehicle = async (req, res) => {
  try {
    const { vehicleNumber, vehicleType, ownerName } = req.body;

    if (!vehicleNumber || !vehicleType) {
      return res.status(400).json({
        success: false,
        message: "Vehicle number and type are required"
      });
    }

    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      {
        vehicleNumber: vehicleNumber.toUpperCase().trim(),
        vehicleType,
        ownerName: ownerName || "Unknown"
      },
      { new: true, runValidators: true }
    );

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found"
      });
    }

    return res.json({
      success: true,
      message: "Vehicle updated successfully",
      vehicle
    });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message: error.code === 11000
        ? "Vehicle number already exists"
        : error.message
    });
  }
};

// Delete vehicle
exports.deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found"
      });
    }

    return res.json({
      success: true,
      message: "Vehicle deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
