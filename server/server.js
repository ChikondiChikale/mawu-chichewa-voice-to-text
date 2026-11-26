require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const clientDirectory = path.join(__dirname, "../dist");

const AUTH_TOKEN = process.env.AUTH_TOKEN;

if (!AUTH_TOKEN) {
  console.error("ERROR: AUTH_TOKEN must be set in the server environment.");
  process.exit(1);
}

app.use(cors());
app.use(express.json());
const upload = multer({
  limits: { fileSize: 25 * 1024 * 1024 },
});

app.get("/healthz", (req, res) => {
  res.json({ status: "ok" });
});

app.post(
  "/api/transcribe",
  upload.single("audio"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No audio file was received.",
        });
      }

      const formData = new FormData();

      formData.append(
        "audio",
        new Blob(
          [req.file.buffer],
          {
            type:
              req.file.mimetype ||
              "audio/webm",
          }
        ),
        req.file.originalname || "mawu-recording.webm"
      );

      // Chichewa language code
      formData.append("language", "nya");

      console.log(
        "Sending audio to Sunbird AI..."
      );

      const response = await fetch(
        "https://api.sunbird.ai/tasks/audio/transcriptions",
        {
          method: "POST",

          headers: {
            Authorization:
              `Bearer ${AUTH_TOKEN}`,
          },

          body: formData,
        }
      );

      const responseText =
        await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        data = {
          raw_response: responseText,
        };
      }

      if (!response.ok) {
        console.error(
          "Sunbird API error:",
          data
        );

        return res.status(response.status).json({
          success: false,
          message:
            "Sunbird transcription failed.",
          error: data,
        });
      }

      console.log(
        "Sunbird transcription completed."
      );

      const transcript =
        data.audio_transcription || "";

      return res.json({
        success: true,
        transcript,
        language:
          data.language || "nya",
        duration_seconds:
          data.duration_seconds || null,
      });

    } catch (error) {
      console.error(
        "Transcription error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "An error occurred while processing the audio.",
        error: error.message,
      });
    }
  }
);

app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found." });
});

app.use(express.static(clientDirectory));
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(clientDirectory, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `MAWU backend running on port ${PORT}`
  );
});