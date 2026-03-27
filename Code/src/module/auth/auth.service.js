import { GOOGLE_CLIENT_ID } from "../../../config/config.service.js";
import {
  BadRequestException,
  compareHash,
  ConflictException,
  createLoginCredential,
  createOtp,
  decryption,
  EmailEnum,
  encryption,
  eventEmitter,
  generateHash,
  hashApproachEnum,
  NotFoundException,
  otpTemplate,
  ProviderEnum,
  RoleEnum,
  sendEmail,
} from "../../common/index.js";
import {
  baseRevokeTokenKey,
  blockOtpKey,
  deleteKey,
  get,
  incr,
  keys,
  maxAttemptOtpKey,
  otpKey,
  set,
  ttl,
} from "../../common/services/redis.service.js";
import {
  create,
  findOne,
  findOneAndUpdate,
  UserModel,
} from "../../DB/index.js";
import { OAuth2Client } from "google-auth-library";

export const sendEmailOtp = async ({ email, subject, title } = {}) => {
  const isBlockTtl = await ttl(blockOtpKey({ email, subject }));

  if (isBlockTtl > 0) {
    throw BadRequestException({
      message: `You can't get otp while you have been blocked, try after ${isBlockTtl}`,
    });
  }
  const remainingOtpTtl = await ttl(otpKey({ email, subject }));
  if (remainingOtpTtl > 0) {
    throw BadRequestException({
      message: `current OTP still valid, and will expired in ${remainingOtpTtl}`,
    });
  }

  let maxTrial = await get(maxAttemptOtpKey({ email, subject }));
  if (maxTrial >= 3) {
    await set({
      key: blockOtpKey({ email, subject }),
      value: 1,
      ttl: 60,
    });
    throw BadRequestException({
      message: `you reached the max trial, max trial is ${maxTrial}`,
    });
  }
  const otpCode = await createOtp();

  await set({
    key: otpKey({ email, subject }),
    value: await generateHash({ plainText: `${otpCode}` }),
    ttl: 120,
  });

  eventEmitter.emit("sendEmail", async () => {
    await sendEmail({
      to: email,
      subject,
      html: otpTemplate(otpCode, email, title),
    });
  });

  await incr(maxAttemptOtpKey({ email, subject }));
};

export const signup = async (inputs) => {
  const { username, email, password, phone } = inputs;

  const checkAccountExists = await findOne({
    model: UserModel,
    filter: { email },
  });
  if (checkAccountExists) {
    throw ConflictException({ message: "Email exists" });
  }

  const user = await create({
    model: UserModel,
    data: {
      username,
      email,
      password: await generateHash({
        plainText: password,
        approach: hashApproachEnum.argon2,
      }),
      phone: await encryption(phone),
    },
  });


  await sendEmailOtp({
    email,
    subject: EmailEnum.ConfirmEmail,
    title: "Verify Email",
  });

  return user;
};

export const confirmEmail = async (inputs) => {
  const { email, otp } = inputs;

  const account = await findOne({
    model: UserModel,
    filter: {
      email,
      confirmEmail: { $exists: false },
      provider: ProviderEnum.System,
    },
  });

  if (!account) {
    throw NotFoundException({ message: "Account notfound !" });
  }
  const hashOtp = await get(otpKey({ email, subject: EmailEnum.ConfirmEmail }));
  if (!hashOtp) {
    throw NotFoundException({ message: "Expired otp" });
  }
  if (!(await compareHash({ plainText: otp, cipherText: hashOtp }))) {
    throw ConflictException({ message: "Invalid otp or email" });
  }
  account.confirmEmail = new Date();
  await account.save();

  const OTPKey = otpKey({ email, subject: EmailEnum.ConfirmEmail });
  const delMaxAttemptsKeys = maxAttemptOtpKey({
    email,
    subject: EmailEnum.ConfirmEmail,
  });

  await deleteKey(OTPKey, delMaxAttemptsKeys);

  return;
};

export const resendEmail = async (inputs) => {
  const { email } = inputs;

  const account = await findOne({
    model: UserModel,
    filter: {
      email,
      confirmEmail: { $exists: false }, // after finsh make it false
      provider: ProviderEnum.System,
    },
  });

  if (!account) {
    throw NotFoundException({ message: "Failed to find matched accounts !" });
  }

  await sendEmailOtp({
    email,
    subject: EmailEnum.ConfirmEmail,
    title: "Verify Email",
  });

  return;
};

export const requestForgotPassword = async (inputs) => {
  const { email } = inputs;

  const account = await findOne({
    model: UserModel,
    filter: {
      email,
      confirmEmail: { $exists: true },
      provider: ProviderEnum.System,
    },
  });

  if (!account) {
    throw NotFoundException({ message: "Failed to find matched accounts !" });
  }

  await sendEmailOtp({
    email,
    subject: EmailEnum.ForgotPassword,
    title: "Reset Code",
  });

  return;
};

export const verifyForgotPassword = async (inputs) => {
  const { email, otp } = inputs;

  const hashOtp = await get(
    otpKey({ email, subject: EmailEnum.ForgotPassword }),
  );

  if (!hashOtp) {
    throw NotFoundException({ message: "Expired OTP" });
  }

  if (!(await compareHash({ plainText: otp, cipherText: hashOtp }))) {
    throw ConflictException({ message: "Invalid OTP" });
  }

  return;
};

export const resetForgotPassword = async (inputs) => {
  const { otp, email, password } = inputs;

  await verifyForgotPassword({ email, otp });

  const user = await findOneAndUpdate({
    model: UserModel,
    filter: {
      email,
      confirmEmail: { $exists: true },
      provider: ProviderEnum.System,
    },
    data: {
      password: await generateHash({
        plainText: password,
        approach: hashApproachEnum.argon2,
      }),
      changeCredentialTime: new Date(),
    },
  });

  if (!user) {
    throw NotFoundException({ message: "Account not exist" });
  }

  const otpKeyName = otpKey({ email, subject: EmailEnum.ForgotPassword });
  const maxAttemptKeyName = maxAttemptOtpKey({
    email,
    subject: EmailEnum.ForgotPassword,
  });

  const deltokenKeys = await keys(baseRevokeTokenKey(user._id));

  await deleteKey(...deltokenKeys, otpKeyName, maxAttemptKeyName);

  return;
};

export const login = async (inputs, issuer) => {
  const { email, password } = inputs;

  const user = await findOne({
    model: UserModel,
    filter: { email, confirmEmail: { $exists: true } },
  });
  if (
    !user ||
    !(await compareHash({
      plainText: password,
      cipherText: user.password,
      approach: hashApproachEnum.argon2,
    }))
  ) {
    throw NotFoundException({ message: "Invalid login credentials" });
  }

  // get token
  const { accessToken, refreshToken } = await createLoginCredential(
    user,
    issuer,
  );


  if (user.phone) {
    try {
      const decryptedPhone = await decryption(user.phone);
      user.phone = decryptedPhone;
    } catch (err) {
    }
  }

  return { user, accessToken, refreshToken };
};

const client = new OAuth2Client();
async function verify(idToken) {
  const ticket = await client.verifyIdToken({
    idToken,
    audience: GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();

  return payload;
}

export const signupWithGmail = async (body) => {
  const { idToken } = body;

  const payload = await verify(idToken);

  if (!payload.email_verified) {
    throw NotFoundException({ message: "Email not verified" });
  }
  const checkIfUser = await findOne({
    model: UserModel,
    filter: { email: payload.email },
  });
  if (checkIfUser) {
    throw ConflictException({ message: "Email already exists" });
  }
  const user = await create({
    model: UserModel,
    data: [
      {
        firstName: payload.given_name,
        lastName: payload.family_name,
        email: payload.email,
        password: await generateHash({
          plainText: payload.sub,
          approach: hashApproachEnum.argon2,
        }),
        provider: ProviderEnum.Google,
        username: payload.email.split("@")[0],
        role: RoleEnum.User,
      },
    ],
  });
  console.log({ user });

  return "User created successfuly 👍";
};

export const loginWithGmail = async (body, issuer) => {
  const { idToken } = body;

  const payload = await verify(idToken);

  if (!payload) {
    throw NotFoundException({ message: "Invalid credentials" });
  }
  const user = await findOne({
    model: UserModel,
    filter: {
      email: payload.email,
    },
  });
  if (!user) {
    throw ConflictException({ message: "Invalid credentials" });
  }

  return await createLoginCredential(user, issuer);
};
