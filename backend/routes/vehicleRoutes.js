
const express = require("express");
const router = express.Router();

const {
  registerVehicle,
  getVehicles,
  findOrRegisterVehicle,
  assignRfidTag,
  simulateRfidScan,
  updateVehicle,
  deleteVehicle
} = require("../controllers/vehicleController");

router.post("/register", registerVehicle);
router.get("/", getVehicles);
router.post("/find-or-register", findOrRegisterVehicle);

// RFID routes
router.post("/assign-rfid", assignRfidTag);
router.post("/scan-rfid", simulateRfidScan);

// Update and delete
router.put("/:id", updateVehicle);
router.delete("/:id", deleteVehicle);

module.exports = router;
