import { compare, genSalt, hash } from "bcrypt";
import { SALT_ROUND } from "../../../../config/config.service.js";
import * as argons from "argon2";
import { hashApproachEnum } from "../../enum/security.enum.js";

export const generateHash = async ({
  plainText,
  salt = SALT_ROUND,
  minor = "b",
  approach = hashApproachEnum.argon2,
} = {}) => {
  let cipherText;

  switch (approach) {
    case hashApproachEnum.argon2:
      cipherText = await argons.hash(plainText);
      break;

    default:
      const generatesalt = await genSalt(SALT_ROUND, minor);
      cipherText = await hash(plainText, generatesalt);
      break;
  }

  return cipherText;
};

export const compareHash = async ({
  plainText,
  cipherText,
  approach = hashApproachEnum.argon2,
} = {}) => {
  let matchCompare = false;

  switch (approach) {
    case hashApproachEnum.argon2:
      matchCompare = await argons.verify(cipherText, plainText);
      break;

    default:
      matchCompare = await compare(plainText, cipherText);
      break;
  }

  return matchCompare;
};
