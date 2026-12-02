
const express = require("express");
const router = express.Router();

const {
  createPlaza,
  getPlazas,
  updatePlazaStatus,
  deletePlaza
} = require("../controllers/plazaController");

router.post("/", createPlaza);
router.get("/", getPlazas);
router.patch("/:id/status", updatePlazaStatus);
router.delete("/:id", deletePlaza);

module.exports = router;
