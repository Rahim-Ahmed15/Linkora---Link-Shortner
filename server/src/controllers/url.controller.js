import Url from "../models/url.model.js";
import generateShortCode from "../utils/generateShortCode.js";
import validator from "validator";
import generateQRCode from "../services/qr.service.js";

// =============================
// Create Short URL
// =============================
export const createShortUrl = async (req, res) => {
    try {
        const { originalUrl, customAlias } = req.body;

        if (!originalUrl) {
            return res.status(400).json({
                success: false,
                message: "URL is required",
            });
        }

        if (!validator.isURL(originalUrl)) {
            return res.status(400).json({
                success: false,
                message: "Invalid URL",
            });
        }

        const existingUrl = await Url.findOne({
            originalUrl,
        });

        if (existingUrl) {
            const shortUrl = `http://localhost:5000/${existingUrl.shortCode}`;
            const qrCode = await generateQRCode(shortUrl);

            return res.status(200).json({
                success: true,
                message: "URL already exists",
                data: {
                    shortUrl,
                    qrCode,
                    url: existingUrl,
                },
            });

        }
        const shortCode = customAlias || generateShortCode();

        if (customAlias) {

            const existingAlias = await Url.findOne({
                shortCode,
            });

            if (existingAlias) {
                return res.status(400).json({
                    success: false,
                    message: "Alias already exists",
                });
            }
        }
        const newUrl = await Url.create({
            originalUrl,
            shortCode,
        });

        const shortUrl = `http://localhost:5000/${newUrl.shortCode}`;

        const qrCode = await generateQRCode(shortUrl);

        return res.status(201).json({
            success: true,
            message: "URL Created Successfully",
            data: {
                shortUrl,
                qrCode,
                url: newUrl,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =============================
// Redirect Short URL
// =============================
export const redirectToOriginalUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const url = await Url.findOne({
            shortCode,
        });

        if (!url) {
            return res.status(404).json({
                success: false,
                message: "URL Not Found",
            });
        }

        // Expiry Check
        if (url.expiryDate && url.expiryDate < new Date()) {
            return res.status(410).json({
                success: false,
                message: "URL Expired",
            });
        }

        // Atomic Click Counter
        await Url.findOneAndUpdate(
            { shortCode },
            {
                $inc: {
                    clicks: 1,
                },
            }
        );

        return res.redirect(url.originalUrl);

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// =============================
// Analytics API
// =============================
export const getAnalytics = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const url = await Url.findOne({
            shortCode,
        });

        if (!url) {
            return res.status(404).json({
                success: false,
                message: "URL Not Found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Analytics fetched successfully",
            data: {
                originalUrl: url.originalUrl,
                shortCode: url.shortCode,
                clicks: url.clicks,
                createdAt: url.createdAt,
                expiryDate: url.expiryDate,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const deleteUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const deletedUrl = await Url.findOneAndDelete({
            shortCode,
        });

        if (!deletedUrl) {
            return res.status(404).json({
                success: false,
                message: "URL Not Found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "URL Deleted Successfully",
            data: deletedUrl,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const updateExpiryDate = async (req, res) => {
    try {

        const { shortCode } = req.params;
        const { expiryDate } = req.body;

        if (!expiryDate) {
            return res.status(400).json({
                success: false,
                message: "Expiry Date is required",
            });
        }

        const updatedUrl = await Url.findOneAndUpdate(
            { shortCode },
            {
                expiryDate: new Date(expiryDate),
            },
            {
                new: true,
            }
        );

        if (!updatedUrl) {
            return res.status(404).json({
                success: false,
                message: "URL Not Found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Expiry Date Updated Successfully",
            data: updatedUrl,
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};


export const getAllUrls = async (req, res) => {
    try {

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const sort = req.query.sort || "latest";

        const skip = (page - 1) * limit;

        let sortOption = {};

        if (sort === "latest") {
            sortOption = { createdAt: -1 };
        } 
        else if (sort === "oldest") {
            sortOption = { createdAt: 1 };
        } 
        else if (sort === "clicks") {
            sortOption = { clicks: -1 };
        }

        const urls = await Url.find()
            .sort(sortOption)
            .skip(skip)
            .limit(limit);

        const totalUrls = await Url.countDocuments();

        return res.status(200).json({
            success: true,
            message: "URLs fetched successfully",
            data: {
                totalUrls,
                currentPage: page,
                totalPages: Math.ceil(totalUrls / limit),
                urls,
            },
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};