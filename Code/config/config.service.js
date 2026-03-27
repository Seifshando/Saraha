import { resolve } from "node:path";
import { config } from "dotenv";

export const NODE_ENV = process.env.NODE_ENV;
console.log({ NODE_ENV });

// a way 1 to connection in dev&&prod

// if (NODE_ENV == "development") {
//     config({path:resolve("./config/.env.development")});
// }else if(NODE_ENV == "production"){
//     config({path:resolve("./config/.env.production")});
// }

// a way 2 to connection in dev&&prod

const envPaths = {
  development: "./config/.env.development",
  production: "./config/.env.production",
};

config({ path: resolve(`${envPaths[NODE_ENV]}`) });
//

export const PORT = process.env.PORT ?? 5000;
export const DB_URI = process.env.DB_URI;
export const ENV_BINARY = process.env.ENV_BINARY;
export const USER_ACCESS_TOKEN_SECRET_KEY =
  process.env.USER_ACCESS_TOKEN_SECRET_KEY;
export const USER_REFRESH_TOKEN_SECRET_KEY =
  process.env.USER_REFRESH_TOKEN_SECRET_KEY;
export const SYSTEM_ACCESS_TOKEN_SECRET_KEY =
  process.env.SYSTEM_ACCESS_TOKEN_SECRET_KEY;
export const SYSTEM_REFRESH_TOKEN_SECRET_KEY =
  process.env.SYSTEM_REFRESH_TOKEN_SECRET_KEY;
export const ACCESS_TOKEN_EXPIRES_IN = parseInt(process.env.ACCESS_TOKEN_EXPIRES_IN);
export const REFRESH_TOKEN_EXPIRES_IN = parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN);
// EXPORT GOOGLE_CLIENT_ID
export const SALT_ROUND = Number(process.env.SALT_ROUND);
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
export const REDIS_URI = process.env.REDIS_URI;
export const EMAIL_APP = process.env.EMAIL_APP;
export const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD;
export const Application_Name = process.env.Application_Name;
export const CLOUD_NAME = process.env.CLOUD_NAME;
export const CLOUD_API_KEY = process.env.CLOUD_API_KEY;
export const CLOUD_API_SECRET_KEY = process.env.CLOUD_API_SECRET_KEY;
