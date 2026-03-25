import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";
import { GoogleGenAI, Type } from "@google/genai";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, updateDoc, doc, query, orderBy } from "firebase/firestore";
import fs from "fs";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Firebase config manually for backend
const firebaseConfig = JSON.parse(fs.readFileSync(path.join(__dirname, "firebase-applet-config.json"), "utf8"));

// Initialize Firebase for backend
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// Email Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Create Employee
  app.post("/api/employees", async (req, res) => {
    const { name, email, role, department, joiningDate } = req.body;
    try {
      const employeeRef = await addDoc(collection(db, "employees"), {
        name,
        email,
        role,
        department,
        joiningDate,
        status: "onboarding",
        createdAt: new Date().toISOString(),
      });
      res.json({ id: employeeRef.id, status: "success" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ status: "error", message: "Failed to create employee" });
    }
  });

  // Get Employees
  app.get("/api/employees", async (req, res) => {
    try {
      const q = query(collection(db, "employees"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const employees = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(employees);
    } catch (error) {
      console.error(error);
      res.status(500).json({ status: "error", message: "Failed to fetch employees" });
    }
  });

  // Get Tasks
  app.get("/api/tasks", async (req, res) => {
    try {
      const q = query(collection(db, "tasks"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(tasks);
    } catch (error) {
      console.error(error);
      res.status(500).json({ status: "error", message: "Failed to fetch tasks" });
    }
  });

  // Run AI Pipeline
  app.post("/api/run-pipeline", async (req, res) => {
    const { employeeId } = req.body;

    try {
      // 1. Fetch Employee Data
      const employeesSnapshot = await getDocs(collection(db, "employees"));
      const employeeDoc = employeesSnapshot.docs.find(d => d.id === employeeId);
      if (!employeeDoc) return res.status(404).json({ message: "Employee not found" });
      const employee = employeeDoc.data();

      // 2. Create Pipeline Run
      const pipelineRef = await addDoc(collection(db, "pipeline_runs"), {
        employeeId,
        employeeName: employee.name,
        status: "processing",
        steps: [],
        emailSent: false,
        createdAt: new Date().toISOString(),
      });
      const pipelineId = pipelineRef.id;

      // 3. AI Orchestration (Gemini 1.5 Flash)
      const prompt = `
        You are an enterprise workflow system (FlowMind AI).
        Employee Details:
        Name: ${employee.name}
        Role: ${employee.role}
        Department: ${employee.department}
        Joining Date: ${employee.joiningDate}

        Generate a complete onboarding workflow with the following agents:
        - HR Agent: Onboarding tasks
        - Task Agent: Assigns specific tasks
        - Email Agent: Drafts the welcome email
        - Risk Agent: Checks for compliance or security issues
        - Verifier Agent: Validates all steps

        Return a JSON object with:
        1. tasks: Array of { title, description, assignedAgent, deadline }
        2. workflowSteps: Array of { agent, action, result }
        3. emailContent: { subject, body }
      `;

      const aiResponse = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    assignedAgent: { type: Type.STRING },
                    deadline: { type: Type.STRING }
                  },
                  required: ["title", "description", "assignedAgent", "deadline"]
                }
              },
              workflowSteps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    agent: { type: Type.STRING },
                    action: { type: Type.STRING },
                    result: { type: Type.STRING }
                  },
                  required: ["agent", "action", "result"]
                }
              },
              emailContent: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  body: { type: Type.STRING }
                },
                required: ["subject", "body"]
              }
            }
          }
        }
      });

      const result = JSON.parse(aiResponse.text);

      // 4. Save Tasks to Firestore
      const taskIds = [];
      for (const t of result.tasks) {
        const tRef = await addDoc(collection(db, "tasks"), {
          employeeId,
          ...t,
          status: "pending",
          createdAt: new Date().toISOString(),
        });
        taskIds.push(tRef.id);
      }

      // 5. Send Email (SMTP)
      let emailSent = false;
      if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        try {
          await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: employee.email,
            subject: result.emailContent.subject,
            text: result.emailContent.body,
          });
          emailSent = true;
        } catch (err) {
          console.error("Email sending failed:", err);
        }
      }

      // 6. Update Pipeline Run & Audit Logs
      const steps = result.workflowSteps.map((s: any) => ({
        ...s,
        status: "completed",
        timestamp: new Date().toISOString(),
      }));

      await updateDoc(doc(db, "pipeline_runs", pipelineId), {
        status: "completed",
        steps,
        emailSent,
      });

      // Audit Logs
      for (const s of steps) {
        await addDoc(collection(db, "audit_logs"), {
          pipelineId,
          agent: s.agent,
          message: s.action,
          level: "success",
          timestamp: new Date().toISOString(),
        });
      }

      res.json({ status: "success", pipelineId, emailSent });
    } catch (error) {
      console.error(error);
      res.status(500).json({ status: "error", message: "Pipeline run failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
