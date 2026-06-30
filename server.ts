import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser with size limits for uploaded base64 photos
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ limit: '15mb', extended: true }));

  // API Check Health
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // AI Importance & Rating Prediction Endpoint using @google/genai SDK
  app.post("/api/predict-importance", async (req, res) => {
    try {
      const { category, title, description, imageBase64 } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        console.warn("GEMINI_API_KEY not found. Running in high-fidelity mock mode.");
        // Mock fallback prediction based on category and keywords
        const ratingMap: Record<string, number> = {
          pothole: 4,
          water_leak: 5,
          broken_light: 2,
          garbage: 3,
          other: 2,
        };
        const rating = ratingMap[category] || 3;
        const importance = rating >= 4 ? 'High' : rating >= 3 ? 'Medium' : 'Low';
        return res.json({
          importance,
          rating,
          aiConfidence: 91,
          rationale: `[SIMULATED] High severity identified based on category ${category.toUpperCase()} descriptor keys. Set GEMINI_API_KEY in secrets to activate real AI analysis.`
        });
      }

      // Initialize Gemini using official @google/genai pattern
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const contents: any[] = [];
      let prompt = `Analyze this reported civic hazard or infrastructure issue.
Category: ${category || 'Unknown'}
Title: ${title || 'Unspecified'}
Description: ${description || 'No description provided'}

Evaluate this reported issue. Determine:
1. The estimated importance level: 'High', 'Medium', or 'Low'
2. A severity rating score from 1 to 5 (where 5 is highly dangerous / emergency, 1 is a minor inconvenience)
3. A confidence score from 0 to 100
4. A brief, 1-2 sentence professional rationale explaining your evaluation.

Respond strictly in JSON format matching the schema requested.`;

      // Handle base64 image if provided
      if (imageBase64) {
        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        contents.push({
          inlineData: {
            mimeType: "image/jpeg",
            data: cleanBase64
          }
        });
      }

      contents.push({ text: prompt });

      // Call Gemini 3.5 Flash model
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents.length === 1 ? contents[0].text : { parts: contents },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              importance: { type: Type.STRING, description: "Importance level: High, Medium, or Low" },
              rating: { type: Type.NUMBER, description: "Severity score from 1 to 5" },
              aiConfidence: { type: Type.NUMBER, description: "Confidence score from 0 to 100" },
              rationale: { type: Type.STRING, description: "A brief 1-2 sentence explanation of the rating" }
            },
            required: ["importance", "rating", "aiConfidence", "rationale"]
          }
        }
      });

      if (!response.text) {
        throw new Error("Empty response received from Gemini API");
      }

      const rawJson = response.text.trim();
      const parsedData = JSON.parse(rawJson);
      res.json(parsedData);

    } catch (error: any) {
      console.error("AI Importance prediction error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze image and text with AI" });
    }
  });

  // AI Chatbot endpoint for assisting user and app navigation
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.json({
          text: "Hi! I am the CivicEye AI Assistant. Set up your GEMINI_API_KEY in the Settings panel of AI Studio to activate real AI analysis! For now, here is a helpful guide on navigating the application:\n\n" +
                "• **Interactive Incident Map**: View reported civic issues, see tactical updates, and download PDF or dispatch email logs.\n" +
                "• **Report Hazard Console**: Submit a new hazard with a title, category, description, and photo. Features dynamic AI prediction!\n" +
                "• **Impact Dashboard**: Check global analytics, resolved statistics, and view graphs of resolved histories.\n" +
                "• **Gamification Console**: Browse our leaderboard, participate in ultimate sync challenges, and unlock special achievements."
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const systemInstruction = `You are "CivicEye AI Sentinel", an expert AI assistant inside the CivicEye application.
Your goal is to help the user understand the app's features and navigate them.
The app includes these key components and navigational tabs or sections:
1. "Interactive Incident Map": Allows the user to view reported issues, click markers for telemetry logs, download PDF reports, dispatch email alerts, and see situation updates.
2. "Report Hazard Console" (Add Incident Form): Allows submitting new civic issues (category, title, description, location, severity, and photo). Features automatic AI importance prediction!
3. "Impact Dashboard": Displays analytics and metrics (total issues, resolved, community XP, category breakdown chart, and a resolved issues timeline).
4. "Gamification Logs": Shows community leaderboards, challenges, and user achievements (e.g., locking accomplishments, earning points).
5. "Profile & Google Doc Compile": Allows editing your callsing profile parameters and compiling the tactical project description directly to Google Docs!

If the user asks how to do something, describe the feature clearly and explain where in the app to find it (e.g., on the Map, in the Dashboard, or via the Gamification console). Keep answers concise, highly structured, helpful, and professional. Use markdown formatting.`;

      const contents = [];
      if (history && Array.isArray(history)) {
        for (const turn of history) {
          contents.push({
            role: turn.role,
            parts: [{ text: turn.text }]
          });
        }
      }
      contents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
        }
      });

      res.json({ text: response.text || "I was unable to process that. Let me know if I can help you with app navigation!" });

    } catch (error: any) {
      console.error("AI Chat error:", error);
      res.status(500).json({ error: error.message || "Failed to process chat" });
    }
  });

  // Mock Gmail Auth route for state changes if needed
  app.post("/api/auth/gmail-mock", (req, res) => {
    const { email, password } = req.body;
    if (!email || !email.includes("@")) {
      return res.status(400).json({ error: "Invalid Gmail address" });
    }
    // Simple mock success
    res.json({
      success: true,
      user: {
        email,
        name: email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
      }
    });
  });

  // Vite middleware setup for Development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CivicEye full-stack engine running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
