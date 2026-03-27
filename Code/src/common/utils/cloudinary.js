import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import {
  CLOUD_API_KEY,
  CLOUD_API_SECRET_KEY,
  CLOUD_NAME,
} from "../../../config/config.service.js";

// 1. إعدادات الحساب (هتجيب البيانات دي من Dashboard Cloudinary)
cloudinary.config({
  cloud_name: CLOUD_NAME,
  api_key: CLOUD_API_KEY,
  api_secret: CLOUD_API_SECRET_KEY,
});

// 2. إعداد المخزن (Storage)
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "Saraha_App_Uploads", // اسم الفولدر اللي هيتكريه على Cloudinary
    allowed_formats: ["jpg", "png", "jpeg"], // الأنواع المسموح بها
    transformation: [{ width: 800, quality: "auto:low", fetch_format: "auto" }],
  },
});

export const uploadCloud = multer({ storage });
