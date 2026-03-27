import { REFRESH_TOKEN_EXPIRES_IN } from "../../../config/config.service.js";
import {
  compareHash,
  ConflictException,
  createLoginCredential,
  encryption,
  eventEmitter,
  generateHash,
  hashApproachEnum,
  LogoutEnum,
  NotFoundException,
} from "../../common/index.js";
import {
  baseRevokeTokenKey,
  deleteKey,
  keys,
  revokeTokenKey,
  set,
} from "../../common/services/redis.service.js";
import { findOne, findOneAndUpdate } from "../../DB/db.repository.js";
import { UserModel } from "../../DB/index.js";

const createRevokeToken = async ({ UserID, jti, ttl }) => {
  await set({
    key: revokeTokenKey({ userId: UserID, jti }),
    value: jti,
    ttl,
  });
  return;
};

export const GetUser = async (user) => {
  return user;
};

export const shareProfile = async (userId) => {
  const profile = await findOne({
    model: UserModel,
    filter: { _id: userId },
    select: "-password",
  });

  if (!profile) {
    throw NotFoundException({ message: "Profile not found" });
  }

  if (profile.phone) {
    profile.phone = await encryption(profile.phone);
  }

  return profile;
};

export const profileImage = async (file, user) => {
  // 1. التأكد إن فيه ملف رفعته من الـ Postman
  if (!file) {
    throw NotFoundException({ message: "No file uploaded" });
  }

  // 2. تحديث لينك الصورة (مع Cloudinary بنستخدم file.path)
  const updatedUser = await findOneAndUpdate({
    model: UserModel,
    filter: { _id: user._id },
    data: { profilePicture: file.path }, // تأكد إن اسم الفيلد في السكيما profilePicture
    select: "-password -oldPasswords",
  });

  return updatedUser;
};

export const profileCoverImage = async (files, user) => {
  if (!files || files.length === 0) return user;

  const attachments = files.map((file) => file.path);

  // 🚀 ابعت الـ Event وماتستناش الـ Database Update
  eventEmitter.emit("updateUserMedia", {
    userId: user._id,
    updateData: { $set: { profileCoverImage: attachments } },
  });

  // رجع اللينكات الجديدة فوراً عشان الـ Router يبعتها في الـ Response
  return attachments;
};
export const routate_token = async (user, { UserID, iat, jti }, issuer) => {
  await createRevokeToken({ UserID, jti, ttl: iat + REFRESH_TOKEN_EXPIRES_IN });
  return createLoginCredential(user, issuer);
};

export const Logout = async ({ flag }, user, { iat, jti, UserID }) => {
  console.log({ jti, UserID });

  let status = 200;
  switch (flag) {
    case LogoutEnum.All:
      user.changeCredentialTime = new Date();
      user.save();

      await deleteKey(await keys(baseRevokeTokenKey(UserID)));
      break;

    default:
      await createRevokeToken({
        UserID,
        jti,
        ttl: iat + REFRESH_TOKEN_EXPIRES_IN,
      });

      status = 201;
      break;
  }

  return status;
};

export const updatePassword = async (
  { oldPassword, password },
  user,
  issuer,
) => {
  if (
    !(await compareHash({ plainText: oldPassword, cipherText: user.password }))
  ) {
    throw ConflictException({ message: "Invalid password" });
  }

  for (const hash of user.oldPasswords) {
    if (await compareHash({ plainText: password, cipherText: hash })) {
      throw ConflictException({
        message: "this password is already used before",
      });
    }
  }

  user.oldPasswords.push(user.password);
  user.password = await generateHash({
    plainText: password,
    approach: hashApproachEnum.argon2,
  });
  ((user.changeCredentialTime = new Date()), await user.save());

  await deleteKey(await keys(baseRevokeTokenKey(user._id)));

  return await createLoginCredential(user, issuer);
};
