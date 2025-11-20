const fs = require("fs");
const { PdfReader } = require("pdfreader");
const refineResumeText = require("../services/geminiService");
const Resume = require("../models/resume");

const uploadResume = async (req, res) => {
    let filePath = null;
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded." });
        }

        filePath = req.file.path;

        // Extract text from PDF
        let fullText = "";

        await new Promise((resolve, reject) => {
            new PdfReader().parseFileItems(filePath, (err, item) => {
                if (err) reject(err);
                else if (!item) resolve();
                else if (item.text) fullText += item.text + " ";
            });
        });

        if (!fullText.trim()) {
            // Clean up file if no text extracted
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
            return res.status(400).json({ message: "Could not extract text from PDF." });
        }

        // ---- Send to Gemini ----
        const cleaned = await refineResumeText(fullText);
        
        // Parse JSON response from Gemini (handle markdown code blocks if present)
        let refinedJson;
        try {
            // Remove markdown code blocks if present
            let jsonString = cleaned.trim();
            if (jsonString.startsWith("```json")) {
                jsonString = jsonString.replace(/^```json\n?/, "").replace(/\n?```$/, "");
            } else if (jsonString.startsWith("```")) {
                jsonString = jsonString.replace(/^```\n?/, "").replace(/\n?```$/, "");
            }
            refinedJson = JSON.parse(jsonString);
        } catch (parseError) {
            console.error("Error parsing Gemini response:", parseError);
            console.error("Raw response:", cleaned);
            throw new Error("Failed to parse response from Gemini. Please try again.");
        }

        // Get userId from request body or set default (you can modify this based on your auth setup)
        const userId = req.body.userId || req.user?.id || 1; // Default to 1 if not provided

        // Save to database
        const resumeData = {
            userId: userId,
            name: refinedJson.name || null,
            email: refinedJson.email || null,
            phone: refinedJson.phone || null,
            summary: refinedJson.summary || null,
            skills: refinedJson.skills || [],
            experience: refinedJson.experience || [],
            education: refinedJson.education || [],
            projects: refinedJson.projects || null,
        };

        const savedResume = await Resume.create(resumeData);

        // Clean up uploaded file after successful processing
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        res.status(200).json({
            message: "Resume processed and saved successfully.",
            resumeId: savedResume.id,
            data: savedResume
        });

    } catch (error) {
        // Clean up file on error
        if (filePath && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        console.error("Error uploading resume:", error);
        res.status(500).json({
            message: "Server error while processing resume.",
            error: error.message
        });
    }
};

const getResume = async (req, res) => {
    try {
        const userId = req.params.userId;
        const resume = await Resume.findOne({ where: { userId: userId } });
        if (!resume) {
            return res.status(404).json({ message: "Resume not found for the user." });
        }
        res.status(200).json(resume);
    } catch (error) {
        console.error("Error fetching resume:", error);
        res.status(500).json({
            message: "Server error while fetching resume.",
            error: error.message
        });
    }
};
module.exports = { uploadResume, getResume };   