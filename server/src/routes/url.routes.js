import express from "express";
import {
    createShortUrl,
    redirectToOriginalUrl,
    getAnalytics,
    deleteUrl,
    updateExpiryDate,
    getAllUrls
} from "../controllers/url.controller.js";
const router = express.Router();

router.post("/create", createShortUrl);
router.get("/analytics/:shortCode", getAnalytics);
router.delete("/:shortCode", deleteUrl);
router.patch("/:shortCode", updateExpiryDate);
router.get("/:shortCode", redirectToOriginalUrl);
router.get("/",getAllUrls);
export default router;