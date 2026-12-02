
const TollPlaza = require("../models/TollPlaza");

// Register a new toll plaza
exports.createPlaza = async (req, res) => {
  try {
    const {
      plazaName,
      plazaCode,
      location,
      numberOfLanes
    } = req.body;

    if (!plazaName || !plazaCode || !location) {
      return res.status(400).json({
        success: false,
        message: "Plaza name, code and location are required"
      });
    }

    const existingPlaza = await TollPlaza.findOne({
      plazaCode: plazaCode.toUpperCase().trim()
    });

    if (existingPlaza) {
      return res.status(409).json({
        success: false,
        message: "Toll plaza code already exists"
      });
    }

    const plaza = await TollPlaza.create({
      plazaName,
      plazaCode,
      location,
      numberOfLanes
    });

    res.status(201).json({
      success: true,
      message: "Toll plaza registered successfully",
      plaza
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all toll plazas
exports.getPlazas = async (req, res) => {
  try {
    const plazas = await TollPlaza.find().sort({
      createdAt: -1
    });

    res.json({
      success: true,
      totalPlazas: plazas.length,
      plazas
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update toll plaza status
exports.updatePlazaStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plaza status"
      });
    }

    const plaza = await TollPlaza.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!plaza) {
      return res.status(404).json({
        success: false,
        message: "Toll plaza not found"
      });
    }

    res.json({
      success: true,
      message: `Toll plaza ${status}`,
      plaza
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete toll plaza
exports.deletePlaza = async (req, res) => {
  try {
    const plaza = await TollPlaza.findByIdAndDelete(req.params.id);

    if (!plaza) {
      return res.status(404).json({
        success: false,
        message: "Toll plaza not found"
      });
    }

    res.json({
      success: true,
      message: "Toll plaza deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
