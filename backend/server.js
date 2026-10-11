const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const os = require("os");

const {
    analyzeResumeWithPython
} = require("./services/pythonService");

const {
    saveResumeAnalysis,
    getResumeHistory
} = require("./services/resumeDbService");

const app = express();
const PORT = Number(process.env.PORT || 5000);

const allowedOrigins = (process.env.FRONTEND_ORIGINS || "http://localhost:5173")
    .split(",").map(value => value.trim());
app.use((req, res, next) => {
    const origin = req.headers.origin;
    res.vary("Origin");
    if (origin && !allowedOrigins.includes(origin)) {
        return res.status(403).json({ message: "Origin is not allowed" });
    }
    if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
});
app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.send("AI Resume Analyzer Backend Running");
});

// Project information
app.get("/api/project", (req, res) => {
    return res.status(200).json({
        projectName: "AI Resume Analyzer",
        description: "AI-powered resume and job matching",
        status: "Development"
    });
});

// Job description API
app.post("/api/job-description", (req, res) => {
    const { jobDescription } = req.body || {};

    if (
        typeof jobDescription !== "string" ||
        !jobDescription.trim()
    ) {
        return res.status(400).json({
            message: "Valid job description is required"
        });
    }

    return res.status(200).json({
        message: "Job description received successfully",
        jobDescription
    });
});

// Upload directory
const uploadDir = process.env.NODE_ENV === "production"
    ? path.join(os.tmpdir(), "resume-analyzer-uploads")
    : path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

// File storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" +
            Math.round(Math.random() * 1e9) + ".pdf";

        cb(null, uniqueName);
    }
});

// Upload validation
const upload = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const validMime = file.mimetype === "application/pdf";
        const validExtension =
            path.extname(file.originalname).toLowerCase() === ".pdf";

        if (validMime && validExtension) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF files are allowed"));
        }
    }
});

// Existing upload API
app.post(
    "/api/upload-resume",
    upload.single("resume"),
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF resume"
            });
        }

        return res.status(201).json({
            message: "Resume uploaded successfully",
            filename: req.file.filename,
            size: req.file.size
        });
    }
);

// Upload + analyze + save to PostgreSQL
app.post(
    "/api/resume/analyze",
    upload.single("resume"),
    async (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a PDF resume"
            });
        }

        try {
            const { jobDescription } = req.body || {};

            if (
                typeof jobDescription !== "string" ||
                !jobDescription.trim()
            ) {
                return res.status(400).json({
                    message: "Valid job description is required"
                });
            }

            // Run Python NLP analysis
            const analysis = await analyzeResumeWithPython(
                req.file.path,
                jobDescription
            );

            // Save result to PostgreSQL
            const saved = await saveResumeAnalysis(
                req.file.originalname,
                jobDescription,
                analysis
            );

            return res.status(200).json({
                message: "Resume analyzed and saved successfully",
                analysisId: saved.id,
                createdAt: saved.created_at,
                analysis
            });

        } catch (error) {
            console.error(
                "Resume analysis or database error:",
                error.message
            );

            return res.status(500).json({
                message: "Resume analysis or saving failed"
            });

        } finally {
            // Delete temporary uploaded PDF
            fs.unlink(req.file.path, (error) => {
                if (error) {
                    console.error(
                        "File cleanup error:",
                        error.message
                    );
                }
            });
        }
    }
);

// Development-only JSON analysis API
app.post(
    "/api/resume/analyze-json",
    async (req, res) => {
        try {
            const { resume, jobDescription } = req.body || {};

            if (
                typeof jobDescription !== "string" ||
                !jobDescription.trim()
            ) {
                return res.status(400).json({
                    message: "Valid job description is required"
                });
            }

            if (resume !== "sample.pdf") {
                return res.status(400).json({
                    message: "Only sample.pdf is supported"
                });
            }

            const pdfPath = path.join(uploadDir, "sample.pdf");

            if (!fs.existsSync(pdfPath)) {
                return res.status(404).json({
                    message: "sample.pdf not found"
                });
            }

            const analysis = await analyzeResumeWithPython(
                pdfPath,
                jobDescription
            );

            return res.status(200).json({
                message: "Resume analyzed successfully",
                analysis
            });

        } catch (error) {
            console.error("JSON analysis error:", error.message);

            return res.status(500).json({
                message: "Resume analysis failed"
            });
        }
    }
);

// NEW: Get resume analysis history
app.get("/api/resume/history", async (req, res) => {
    try {
        const history = await getResumeHistory();

        return res.status(200).json({
            message: "Resume history fetched successfully",
            count: history.length,
            history
        });

    } catch (error) {
        console.error("History error:", error.message);

        return res.status(500).json({
            message: "Failed to fetch resume history"
        });
    }
});

// Error handling
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: err.message
        });
    }

    if (err) {
        return res.status(400).json({
            message: err.message
        });
    }

    next();
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});
