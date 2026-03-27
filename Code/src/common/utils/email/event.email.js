import { EventEmitter } from "node:events";

export const eventEmitter = new EventEmitter({});

eventEmitter.on("sendEmail", async (fn) => {
  try {
    await fn();
  } catch (error) {
    console.log(`Fail send email, ${error}`);
  }
});
