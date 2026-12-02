
const express = require("express");
const multer = require("multer");
const sharp = require("sharp");
const { createWorker } = require("tesseract.js");

const router = express.Router();

// Image upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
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

// Indian vehicle number plate pattern
const platePattern =
  /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$/;

// Test detection API
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Advanced AI Detection API is working!"
  });
});

// Advanced number plate recognition
router.post("/frame", upload.single("image"), async (req, res) => {
  let worker;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a vehicle image."
      });
    }

    console.log("======= ADVANCED OCR START =======");
    console.log("Image:", req.file.originalname);

    // Rotate image using its metadata
    const rotatedBuffer = await sharp(req.file.buffer)
      .rotate()
      .toBuffer();

    // Create enhanced image versions
    const normalImage = await sharp(rotatedBuffer)
      .resize({
        width: 1600,
        withoutEnlargement: false
      })
      .grayscale()
      .normalize()
      .sharpen()
      .png()
      .toBuffer();

    const thresholdImage = await sharp(rotatedBuffer)
      .resize({
        width: 1600,
        withoutEnlargement: false
      })
      .grayscale()
      .normalize()
      .sharpen()
      .threshold(160)
      .png()
      .toBuffer();

    const imageVersions = [
      {
        name: "Enhanced Image",
        buffer: normalImage
      },
      {
        name: "High Contrast Image",
        buffer: thresholdImage
      }
    ];

    // Start OCR worker
    worker = await createWorker("eng");

    const modes = [
      { name: "Single Line", value: "7" },
      { name: "Single Block", value: "6" },
      { name: "Sparse Text", value: "11" }
    ];

    let detectedPlate = "";
    let recognizedText = "";
    let bestConfidence = -1;

    const attempts = [];

    // Try every image version and OCR mode
    for (const image of imageVersions) {
      for (const mode of modes) {

        await worker.setParameters({
          tessedit_pageseg_mode: mode.value,
          tessedit_char_whitelist:
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
        });

        const result = await worker.recognize(
          image.buffer
        );

        const text = result.data.text || "";

        const cleanedText = text
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "");

        const confidence =
          Number(result.data.confidence) || 0;

        console.log(
          image.name,
          "|",
          mode.name,
          "|",
          cleanedText,
          "| Confidence:",
          confidence
        );

        const possiblePlates =
          cleanedText.match(
            /[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}/g
          ) || [];

        let validPlate = "";

        for (const plate of possiblePlates) {
          if (platePattern.test(plate)) {
            validPlate = plate;
            break;
          }
        }

        attempts.push({
          imageVersion: image.name,
          mode: mode.name,
          text: cleanedText,
          confidence,
          validPlate
        });

        // Keep the highest-confidence valid plate
        if (
          validPlate &&
          confidence > bestConfidence
        ) {
          detectedPlate = validPlate;
          recognizedText = text;
          bestConfidence = confidence;
        }
      }
    }

    // Recognition quality
    let quality = "Not Recognized";

    if (detectedPlate) {
      if (bestConfidence >= 80) {
        quality = "High";
      } else if (bestConfidence >= 50) {
        quality = "Medium";
      } else {
        quality = "Low";
      }
    }

    console.log("Detected:", detectedPlate);
    console.log("Confidence:", bestConfidence);
    console.log("Quality:", quality);
    console.log("======= ADVANCED OCR END =======");

    return res.status(200).json({
      success: true,

      message: detectedPlate
        ? "Number plate detected successfully."
        : "No valid number plate found. Try a clearer image.",

      fileName: req.file.originalname,

      recognizedText,

      candidatePlateText: detectedPlate,

      detectedPlate,

      confidence: detectedPlate
        ? bestConfidence
        : 0,

      quality,

      attempts
    });

  } catch (error) {
    console.error("ADVANCED OCR ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Advanced image processing failed.",
      error: error.message
    });

  } finally {
    if (worker) {
      try {
        await worker.terminate();
        console.log("OCR worker stopped.");
      } catch (error) {
        console.error(
          "Worker shutdown error:",
          error.message
        );
      }
    }
  }
});

module.exports = router;
