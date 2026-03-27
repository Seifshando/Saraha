import { eventEmitter } from "../../common/index.js";
import { UserModel } from "../../DB/index.js";

eventEmitter.on("updateUserMedia", async ({ userId, updateData }) => {
  try {
    await UserModel.findByIdAndUpdate(userId, updateData);
    console.log(`[Event] Media updated for user ${userId}`);
  } catch (error) {
    console.log(`[Event Error] Failed to update media: ${error}`);
  }
});
