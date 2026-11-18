
const express = require("express");
const router = express.Router();

const {
  registerVehicle,
  getVehicles,
  findOrRegisterVehicle
} = require("../controllers/vehicleController");

router.post("/register", registerVehicle);
router.get("/", getVehicles);
router.post("/find-or-register", findOrRegisterVehicle);

module.exports = router;
