
const express = require("express");
const cors = require("cors");
const recipesRouter = require("./routes/recipes");

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/recipes", recipesRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Body is not valid JSON"
    });
  }

  res.status(500).json({ message: "Server error" });
});

module.exports = app;
