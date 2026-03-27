import crypto from "crypto";
import { ENV_BINARY } from "../../../../config/config.service.js";

// iv use ---> IV_length
// text as input in func.
// ENC_SECRET_KEY  

const IV_LENGTH = 16;
const ENC_SECRET_KEY = crypto.createHash("sha256").update(ENV_BINARY).digest() // force any ENC_SECRET_KEY input to be 32 byte

export const encryption = async (text) => {
  const iv = crypto.randomBytes(IV_LENGTH);

//   console.log({ iv });

  const cipher = crypto.createCipheriv("aes-256-cbc", ENC_SECRET_KEY, iv);
//   console.log({ cipher });

  let encryptedData = cipher.update(text, "utf-8", "hex");
  encryptedData += cipher.final("hex");

  return `${iv.toString("hex")}:${encryptedData}`;
};

export const decryption = async (encryptedData) => {
  
  const [iv, encryptedText] = Array.from(encryptedData.split(":")); // []

  // console.log({iv,encryptedText});
  

  const binaryLikeIv = Buffer.from(iv, "hex");
  // console.log({binaryLikeIv});
  

  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    ENC_SECRET_KEY,
    binaryLikeIv,
  );

  // console.log({decipher});
  

  let decryptedData = decipher.update(encryptedText, "hex", "utf-8");
  decryptedData += decipher.final("utf-8");

  // console.log(decryptedData);
  
  return decryptedData;
};
