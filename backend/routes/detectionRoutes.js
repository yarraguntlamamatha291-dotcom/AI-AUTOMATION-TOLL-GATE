
const express = require("express");
const multer = require("multer");
const { createWorker } = require("tesseract.js");

const router = express.Router();

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  }
});

router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Detection API is working!"
  });
});

router.post("/frame", upload.single("image"), async (req, res) => {
  let worker;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Vehicle image is required."
      });
    }

    console.log("Vehicle image received:", req.file.originalname);

    worker = await createWorker("eng");

    await worker.setParameters({
      tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
      tessedit_pageseg_mode: "7"
    });

    const { data } = await worker.recognize(req.file.buffer);

    const recognizedText = data.text.trim();

    const candidatePlateText = recognizedText
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    const platePattern =
      /[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}/g;

    const matches = candidatePlateText.match(platePattern);

    const detectedPlate = matches ? matches[0] : "";

    console.log("OCR Text:", recognizedText);
    console.log("Detected Plate:", detectedPlate);

    return res.status(200).json({
      success: true,
      message: "Image processed successfully.",
      fileName: req.file.originalname,
      recognizedText,
      candidatePlateText,
      detectedPlate
    });

  } catch (error) {
    console.error("OCR Error:", error);

    return res.status(500).json({
      success: false,
      message: "Image processing failed.",
      error: error.message
    });

  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
});

module.exports = router;
