import { Router } from "express";
import {
  confirmEmail,
  login,
  loginWithGmail,
  requestForgotPassword,
  resendEmail,
  resetForgotPassword,
  signup,
  signupWithGmail,
  verifyForgotPassword,
} from "./index.js";
import { SuccessResponse } from "../../common/index.js";
import * as validators from "./auth.validation.js";
import { validation } from "../../middleware/validation.middleware.js";
import geoip from "geoip-lite";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { redisClient } from "../../DB/redis.connection.db.js";
import { deleteKey } from "../../common/services/redis.service.js";

const router = Router(); //app

router.post(
  "/signup",
  validation(validators.signupSchema),
  async (req, res) => {
    const account = await signup(req.body);
    return SuccessResponse({ res, status: 201, data: { account } });
  },
);

// rateLimit for Login
const limtter = rateLimit({
  requestPropertyName: "rateLimit",
  windowMs: 2 * 60 * 1000,
  limit: async function (req) {
    const { country } = geoip?.lookup(req.ip) || {};

    return country == "EG" ? 5 : 3;
  },
  legacyHeaders: true, // default true
  standardHeaders: true,
  skipSuccessfulRequests: true, // default false
  handler: (req, res, next) => {
    // handler is  instead of [statusCode, message]
    const timeLeft = Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000);
    return res
      .status(429)
      .json({ message: `To Many Requests, please try after ${timeLeft}` });
  },
  keyGenerator: function (req, res, next) {
    const ip = ipKeyGenerator(req.ip, 56);

    console.log(`${ip}-${req.path}`);
    return `${ip}-${req.path}`;
  },
  store: {
    async incr(key, cb) {
      // get called by keyGenerator
      try {
        const count = await redisClient.incr(key);
        if (count === 1) await redisClient.expire(key, 120); // 2 min TTL
        cb(null, count);
      } catch (err) {
        cb(err);
      }
    },

    async decrement(key) {
      // called by kipFailedRequests:true ,  skipSuccessfulRequests:true,
      if (await redisClient.exists(key)) {
        await redisClient.decr(key);
      }
    },
  },
});

router.post(
  "/login",
  validation(validators.loginSchema),
  limtter,
  async (req, res) => {
    const credentials = await login(req.body, `${req.protocol}://${req.host}`);
    await deleteKey(`${req.ip}-${req.path}`);
    return SuccessResponse({ res, data: { ...credentials } });
  },
);

router.patch(
  "/confirm-email",
  validation(validators.confirmEmailSchema),
  async (req, res) => {
    const account = await confirmEmail(req.body);
    return SuccessResponse({ res });
  },
);

router.patch(
  "/resend-confirm-email",
  validation(validators.resendConfirmEmailSchema),
  async (req, res) => {
    const account = await resendEmail(req.body);
    return SuccessResponse({ res });
  },
);

router.post(
  "/request-forgot-password",
  validation(validators.resendConfirmEmailSchema),
  async (req, res) => {
    const account = await requestForgotPassword(req.body);
    return SuccessResponse({ res });
  },
);

router.patch(
  "/verify-forgot-password",
  validation(validators.confirmEmailSchema),
  async (req, res) => {
    const account = await verifyForgotPassword(req.body);
    return SuccessResponse({ res });
  },
);

router.patch(
  "/reset-forgot-password",
  validation(validators.resetPasswordSchema),
  async (req, res) => {
    const account = await resetForgotPassword(req.body);
    return SuccessResponse({ res });
  },
);

router.post("/signup/gmail", async (req, res) => {
  const message = await signupWithGmail(req.body);
  return SuccessResponse({ res, status: 201, data: { message } });
});

router.post("/login/gmail", async (req, res) => {
  const message = await loginWithGmail(
    req.body,
    `${req.protocol}://${req.host}`,
  );
  return SuccessResponse({ res, data: { message } });
});

export default router;
