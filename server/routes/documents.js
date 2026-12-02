const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const document_router = express.Router();

module.exports = () => {
  // Configure storage
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const patientId = req.params.patient_id;
      const dir = path.join(__dirname, "..", "public", "documents", patientId);

      // Create directory if it doesn't exist
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      cb(null, dir);
    },
    filename: function (req, file, cb) {
      // Add timestamp to prevent filename duplicates
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, file.fieldname + "-" + uniqueSuffix + ext);
    },
  });

  // File filter to restrict file types
  const fileFilter = (req, file, cb) => {
    // Accept images and PDFs
    if (
      file.mimetype.startsWith("image/") ||
      file.mimetype === "application/pdf" ||
      file.mimetype === "text/plain"
    ) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type"), false);
    }
  };

  const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    },
  }).single("document"); // Make sure this matches the field name in the client

  // Upload document for a patient
  document_router.post("/:patient_id", (req, res) => {

    upload(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        // A Multer error occurred when uploading
        console.error("Multer error:", err);
        return res.status(400).json({ error: `Upload error: ${err.message}` });
      } else if (err) {
        // An unknown error occurred when uploading
        console.error("Unknown upload error:", err);
        return res.status(500).json({ error: `Upload error: ${err.message}` });
      }


      // Everything went fine, file is uploaded
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Return file information
      res.status(201).json({
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: `/documents/${req.params.patient_id}/${req.file.filename}`,
        mimetype: req.file.mimetype,
        size: req.file.size,
        uploadDate: new Date(),
      });
    });
  });

  // Get all documents for a patient
  document_router.get("/:patient_id", (req, res) => {
    try {
      const patientId = req.params.patient_id;
      const dir = path.join(__dirname, "..", "public", "documents", patientId);

      if (!fs.existsSync(dir)) {
        return res.status(200).json([]);
      }

      const files = fs.readdirSync(dir);
      const documents = files.map((file) => {
        const stats = fs.statSync(path.join(dir, file));
        const ext = path.extname(file);
        let type = "document";
        if (ext.match(/\.(jpg|jpeg|png|gif)$/i)) type = "image";
        if (ext.match(/\.(pdf)$/i)) type = "pdf";
        if (ext.match(/\.(txt)$/i)) type = "text";

        return {
          filename: file,
          path: `/documents/${patientId}/${file}`,
          type: type,
          size: stats.size,
          uploadDate: stats.mtime,
        };
      });

      res.status(200).json(documents);
    } catch (error) {
      console.error("Error getting documents:", error);
      res.status(500).json({ error: "Failed to retrieve documents" });
    }
  });

  // Delete a document
  document_router.delete("/:patient_id/:filename", (req, res) => {
    try {
      const { patient_id, filename } = req.params;
      const filepath = path.join(
        __dirname,
        "..",
        "public",
        "documents",
        patient_id,
        filename
      );

      if (!fs.existsSync(filepath)) {
        return res.status(404).json({ error: "Document not found" });
      }

      fs.unlinkSync(filepath);
      res.status(200).json({ message: "Document deleted successfully" });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  return document_router;
};
