import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import urlRoutes from "./routes/url.routes.js";
import errorHandler from "./middleware/error.middleware.js";
import { redirectToOriginalUrl } from "./controllers/url.controller.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "../public")));
app.use("/api/url", urlRoutes);

app.get("/", (_, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// Redirect Route
app.get("/:shortCode", redirectToOriginalUrl);

app.use(errorHandler);

export default app;