
import express from "express";

const app = express();
const PORT = 4000;

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "ShopSphere backend is running!",
  });
});

app.listen(PORT, () => {
  console.log(`ShopSphere backend is running on http://localhost:${PORT}`);
});
