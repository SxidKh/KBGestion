require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testGemini() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("❌ API Key missing in .env");
        return;
    }
    console.log("🔑 API Key found:", apiKey.substring(0, 5) + "...");

    // Not using GoogleGenerativeAI class directly for listing models easily with this lib version sometimes, 
    // but let's try a direct fetch to the API to see what's up, or use the lib if it supports it.
    // Actually, let's try 'gemini-1.5-flash' again but maybe the issue is the library version.

    // Let's try to list models using a raw fetch to be sure.
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        if (data.models) {
            console.log("✅ Available Models:");
            data.models.forEach(m => {
                if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                    console.log(`- ${m.name}`);
                }
            });
        } else {
            console.log("❌ No models found or error:", data);
        }
    } catch (error) {
        console.error("❌ Error listing models:", error.message);
    }
}

testGemini();
