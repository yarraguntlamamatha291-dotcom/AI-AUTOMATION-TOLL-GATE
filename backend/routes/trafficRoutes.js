
const express = require("express");
const router = express.Router();

const {
  getTrafficPrediction
} = require("../controllers/trafficController");

router.get("/", getTrafficPrediction);

module.exports = router;
