import mongoose from "mongoose";
import { UserModel } from "./models/user.model.js";
import { DB_URI } from "../../config/config.service.js";

export const connectDB = async () => {
  try {
    await mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log(`DB connect`);
    await UserModel.syncIndexes();
  } catch (error) {
    console.log(`Fail to connect on DB`, error);
  }
};
