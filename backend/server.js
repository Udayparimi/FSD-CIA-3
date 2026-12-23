require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();


// Production trusts only a local reverse proxy that authenticates the operator.
const production = process.env.NODE_ENV === "production";
const operatorKey = process.env.OPERATOR_KEY;
const siteOrigin = process.env.SITE_ORIGIN;
if (production && (!operatorKey || !/^[A-Za-z0-9_-]{32,}$/.test(operatorKey) ||
    !siteOrigin?.startsWith("https://") || new URL(siteOrigin).origin !== siteOrigin ||
    !process.env.MONGO_URI?.trim())) {
  throw new Error("Configure OPERATOR_KEY, HTTPS SITE_ORIGIN and MONGO_URI before startup.");
}
app.disable("x-powered-by");
const allowedOrigins = new Set(production ? [siteOrigin] :
  [3000, 4173, 5173, 5500, 8000, 8080].flatMap(port =>
    ["localhost", "127.0.0.1"].map(host => 'http://' + host + ':' + port))
);
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  res.set("X-Content-Type-Options", "nosniff");
  const origin = req.get("origin");
  if (production && (req.get("x-operator-key") !== operatorKey ||
      (!["GET", "HEAD"].includes(req.method) && origin !== siteOrigin))) {
    return res.status(403).json({ message: "Operator access required." });
  }
  if (!["localhost", "127.0.0.1"].includes(req.hostname) ||
      (origin && !allowedOrigins.has(origin))) {
    return res.status(403).json({ message: "Invalid host or origin." });
  }
  if (["POST", "PUT", "PATCH"].includes(req.method) && !req.is("application/json")) {
    return res.status(415).json({ message: "Send a JSON request." });
  }
  next();
});
app.use(cors({ origin: [...allowedOrigins] }));
app.use(express.json({ limit: "32kb" }));
app.use((err, _req, res, _next) => {
  res.status(err.status === 413 ? 413 : 400).json({ message: "Check JSON format and request size." });
});
app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    const body = req.body;
    if (!body || Array.isArray(body) || Object.keys(body).length === 0 ||
        Object.entries(body).some(([key, value]) =>
          !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key) ||
          (value !== null && typeof value === "object") ||
          (typeof value === "string" && value.length > 1024))) {
      return res.status(400).json({ message: "Invalid record fields." });
    }
    if (body.amount !== undefined && (!["string", "number"].includes(typeof body.amount) ||
        !Number.isFinite(Number(body.amount)) || Number(body.amount) <= 0)) {
      return res.status(400).json({ message: "Enter a positive amount." });
    }
  }
  next();
});





const projectSchema = new mongoose.Schema({
  studentName: String,
  registrationNumber: String,
  projectTitle: String,
  technologyUsed: String,
  guideName: String,
  projectStatus: { type: String, enum: ["proposed", "ongoing", "completed"], required: true }, 
  submissionDate: String,
});

const Project = mongoose.model("Project", projectSchema);
const handle = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

app.get("/projects", handle(async (req, res) => {
  const projects = await Project.find();
  res.json(projects);
}));

app.post("/projects", handle(async (req, res) => {
  const fields = ["studentName", "registrationNumber", "projectTitle", "technologyUsed", "guideName", "submissionDate"];
  if (fields.some(key => typeof req.body[key] !== "string" || !req.body[key].trim())) {
    return res.status(400).json({ message: "Complete all project fields." });
  }
  const date = req.body.submissionDate;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date) {
    return res.status(400).json({ message: "Enter a valid submission date." });
  }
  const newProject = new Project(req.body);
  await newProject.save();
  res.json(newProject);
}));


app.put("/projects/:id", handle(async (req, res) => {
  const updatedProject = await Project.findByIdAndUpdate(
    req.params.id,
    { projectStatus: req.body.projectStatus },
    { new: true, runValidators: true }
  );
  if (!updatedProject) return res.status(404).json({ message: "Project not found" });
  res.json(updatedProject);
}));


app.delete("/projects/:id", handle(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json({ message: "Project deleted" });
}));

const PORT = process.env.PORT || 5000;
app.use((err, _req, res, _next) => {
  const badInput = ["CastError", "ValidationError"].includes(err.name) || err.status === 400;
  res.status(badInput ? 400 : 500).json({ message: badInput ? "Check project details" : "Unable to save changes" });
});

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/project_tracker")
  .then(() => app.listen(PORT, "127.0.0.1", () => console.log("Project tracker ready")))
  .catch(() => { console.error("Check the MongoDB connection"); process.exitCode = 1; });
