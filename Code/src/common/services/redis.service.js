import { redisClient } from "../../DB/redis.connection.db.js";
import { EmailEnum } from "../enum/email.enum.js";

export const baseRevokeTokenKey = (userId) => {
  return `revokedToken::${userId.toString()}`;
};

export const revokeTokenKey = ({ userId, jti } = {}) => {
  return `${baseRevokeTokenKey(userId)}::${jti}`;
};

export const otpKey = ({ email, subject = EmailEnum.ConfirmEmail } = {}) => {
  return `OTP::${email}::${subject}`;
};

export const maxAttemptOtpKey = ({
  email,
  subject = EmailEnum.ConfirmEmail,
} = {}) => {
  return `${otpKey({ email, subject })}::maxAttempts`;
};

export const blockOtpKey = ({
  email,
  subject = EmailEnum.ConfirmEmail,
} = {}) => {
  return `${otpKey({ email, subject })}::block`;
};

export const set = async ({ key, value, ttl } = {}) => {
  try {
    let data = typeof value === "string" ? value : JSON.stringify(value);
    return ttl
      ? await redisClient.set(key, data, { EX: ttl })
      : await redisClient.set(key, data);
  } catch (error) {
    console.log(`Fail with redis set operation`, error);
  }
};

export const get = async (key) => {
  try {
    try {
      return JSON.parse(await redisClient.get(key));
    } catch (error) {
      return await redisClient.get(key);
    }
  } catch (error) {
    console.log(`Fail with redis get operation`, error);
  }
};

export const mGet = async (keys = []) => {
  try {
    return await redisClient.mGet(keys);
  } catch (error) {
    console.log(`Fail with redis get operation`, error);
  }
};

export const keys = async (prefix) => {
  try {
    if (!redisClient.exists(prefix)) return 0;
    return await redisClient.keys(`${prefix}*`);
  } catch (error) {
    console.log(`Fail with redis Keys operation`, error);
  }
};

export const update = async ({ key, value, ttl } = {}) => {
  try {
    if (!redisClient.exists(key)) return 0;
    return await set({ key, value, ttl });
  } catch (error) {
    console.log(`Fail with redis update operation`, error);
  }
};

export const incr = async (key) => {
  try {
    return await redisClient.incr(key);
  } catch (error) {
    console.log(`Fail with redis incr operation`, error);
  }
};

export const deleteKey = async (...keys) => {
  try {
    if (!keys.length || keys[0] === undefined) return 0;
    return await redisClient.del(keys);
  } catch (error) {
    console.log(`Fail with redis delete operation`, error);
  }
};

export const ttl = async (key) => {
  try {
    if (!redisClient.exists(key)) return 0;
    return await redisClient.ttl(key);
  } catch (error) {
    console.log(`Fail with redis ttl operation`, error);
  }
};

export const exists = async (key) => {
  try {
    return await redisClient.exists(key);
  } catch (error) {
    console.log(`Fail with redis exists operation`, error);
  }
};

export const expire = async ({ key, ttl }) => {
  try {
    if (!redisClient.exists(key)) return 0;
    return await redisClient.expire(key, ttl);
  } catch (error) {
    console.log(`Fail with redis expire operation`, error);
  }
};
