import multer from "multer";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { fileFilter } from "./validation.multer.js";

export const localMulter = ({
  customPath = "general",
  validation = [],
  maxSize = 5,
} = {}) => {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const fullPath = resolve(`../uploads/${customPath}`);
      if (!existsSync(fullPath)) {
        mkdirSync(fullPath, { recursive: true });
      }
      cb(null, fullPath);
    },

    filename: function (req, file, cb) {
      const uniqueFileName = randomUUID() + "_" + file.originalname;
      file.finalPath = `uploads/${customPath}/${uniqueFileName}`;
      cb(null, uniqueFileName);
      console.log({ customPath, uniqueFileName });
    },
  });
  return multer({ fileFilter: fileFilter(validation), storage, limits: {fileSize: maxSize * 1024 * 1024}/* convert to bits*/  });
};
