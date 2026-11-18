const Vehicle = require("../models/Vehicle");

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
      ownerName
    });

    res.status(201).json({
      success: true,
      message: "Vehicle registered successfully",
      vehicle
    });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message:
        error.code === 11000
          ? "Vehicle already registered"
          : error.message
    });
  }
};

exports.getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      vehicles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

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

    return res.status(200).json({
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
