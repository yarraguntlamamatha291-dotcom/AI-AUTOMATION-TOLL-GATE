
const express = require("express");
const router = express.Router();

const {
  createTransaction,
  createRfidTransaction,
  getTransactions,
  getRfidTransactions,
  getAiDetectionTransactions,
  updatePaymentStatus
} = require("../controllers/transactionController");

router.post("/", createTransaction);
router.get("/", getTransactions);

router.post("/rfid", createRfidTransaction);
router.get("/rfid-history", getRfidTransactions);

router.get("/ai-detection-history", getAiDetectionTransactions);

router.patch("/:id/payment", updatePaymentStatus);

module.exports = router;
