const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function refineResumeText(rawText) {
    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash"
        });

        const prompt = `
        Convert the following resume text into clean structured JSON.
        IMPORTANT: Return ONLY valid JSON, no markdown, no code blocks, no explanations.
        
        Required JSON structure:
        {
          "name": "string or empty string",
          "email": "string or empty string",
          "phone": "string or empty string",
          "skills": ["array of strings"],
          "experience": [{"title": "string", "company": "string", "duration": "string", "description": "string"}],
          "education": [{"degree": "string", "institution": "string", "year": "string"}],
          "summary": "string or empty string",
          "projects": [{"name": "string", "description": "string", "technologies": ["array"]}]
        }

        Extract all relevant information from the resume text below. If a field is not found, use an empty string or empty array.
        
        Resume text:
        ${rawText}
        `;

        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        // If model not found, provide helpful error message
        if (error.message && error.message.includes("not found")) {
            console.error("Model 'gemini-pro' not found. Please check:");
            console.error("1. Your API key is valid and has access to Gemini models");
            console.error("2. Try using a different model name like 'gemini-1.5-pro' or check Google AI Studio for available models");
            console.error("3. Original error:", error.message);
        }
        throw error;
    }
}

module.exports = refineResumeText;
