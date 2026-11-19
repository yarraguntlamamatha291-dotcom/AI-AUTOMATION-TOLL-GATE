const express = require("express");
const router = express.Router();

const {
  createTransaction,
  getTransactions,
  updatePaymentStatus
} = require("../controllers/transactionController");


router.post("/", createTransaction);
router.get("/", getTransactions);
router.patch("/:id/payment", updatePaymentStatus);

module.exports = router;