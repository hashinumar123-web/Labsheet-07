import express from "express";
import studentRoutes from "./routes/students.js";
import moduleRoutes from "./routes/modules.js";
import { checkConnection } from "./db.js";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20kb" }));
app.use(express.static("public"));

app.use("/api/students", studentRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/modules-summary", moduleRoutes);

// No route matched
app.use((req, res) => {
  res.status(404).json({ error: `Cannot ${req.method} ${req.url}` });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.message);
  const status = err.status ?? (err.type === "entity.parse.failed" ? 400 : 500);
  res.status(status).json({
    error: status === 500 ? "Something went wrong on the server" : "Invalid JSON request body."
  });
});

try {
  await checkConnection();
} catch (err) {
  console.error("Could not connect to MySQL:", err.message);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
