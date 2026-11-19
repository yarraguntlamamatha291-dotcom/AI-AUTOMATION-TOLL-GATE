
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

    console.log("Vehicle image received!");
    console.log("File name:", req.file.originalname);

    // Start Tesseract OCR
    worker = await createWorker("eng", 1, {  
  logger: m => console.log(m)
    });

    // Read text from the uploaded image
    const { data } = await worker.recognize(req.file.buffer);

    const recognizedText = data.text.trim();

    // Clean text to create a possible number-plate candidate
    const candidatePlateText = recognizedText
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");

    res.status(200).json({
      success: true,
      message: "Image processed successfully.",
      fileName: req.file.originalname,
      recognizedText,
      candidatePlateText
    });

  } catch (error) {
    console.error("OCR Error:", error);

    res.status(500).json({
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
