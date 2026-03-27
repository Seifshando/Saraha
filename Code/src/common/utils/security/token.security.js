import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_EXPIRES_IN,
  REFRESH_TOKEN_EXPIRES_IN,
  SYSTEM_ACCESS_TOKEN_SECRET_KEY,
  SYSTEM_REFRESH_TOKEN_SECRET_KEY,
  USER_ACCESS_TOKEN_SECRET_KEY,
  USER_REFRESH_TOKEN_SECRET_KEY,
} from "../../../../config/config.service.js";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from "../response/error.response.js";
import { TypeTokenEnum } from "../../enum/security.enum.js";
import { UserModel } from "../../../DB/index.js";
import { RoleEnum } from "../../enum/user.enum.js";
import { randomUUID } from "node:crypto";
import { get, revokeTokenKey } from "../../services/redis.service.js";

export const genrateToken = async ({
  payload = {},
  secret = USER_ACCESS_TOKEN_SECRET_KEY,
  options = {},
} = {}) => {
  // const payload = {
  //   UserID: user._id,
  // };

  // let signature = undefined;
  // let audience = "User";
  // switch (user.role) {
  //   case RoleEnum.Admin:
  //     signature = SYSTEM_TOKEN_SECRET_KEY;
  //     audience = "System";
  //     break;

  //   default:
  //     signature = USER_ACCESS_TOKEN_SECRET_KEY;
  //     audience = "User";
  //     break;
  // }

  return jwt.sign(payload, secret, options);
};

export const verifyToken = async ({
  token = {},
  secret = USER_ACCESS_TOKEN_SECRET_KEY,
} = {}) => {
  // const authHeader = headers.authorization;

  // if (!authHeader) {
  //   throw UnauthorizedException({ message: "No token provided" });
  // }

  // token = authHeader.split(" ")[1];

  // if (!token) {
  //   throw NotFoundException({ message: "Invalid token format" });
  // }
  return jwt.verify(token, secret);
};

export const detectSignatureLevel = async ({ Level = RoleEnum.User } = {}) => {
  let signature = { accessSignatuer: undefined, refreshSignature: undefined };
  switch (Level) {
    case RoleEnum.Admin:
      signature = {
        accessSignatuer: SYSTEM_ACCESS_TOKEN_SECRET_KEY,
        refreshSignature: SYSTEM_REFRESH_TOKEN_SECRET_KEY,
      };
      break;

    default:
      signature = {
        accessSignatuer: USER_ACCESS_TOKEN_SECRET_KEY,
        refreshSignature: USER_REFRESH_TOKEN_SECRET_KEY,
      };
      break;
  }
  return signature;
};

export const getTokenSignature = async ({
  tokenType = TypeTokenEnum.Access,
  level,
} = {}) => {
  const { accessSignatuer, refreshSignature } = await detectSignatureLevel({
    level,
  });
  let signature = undefined;
  switch (tokenType) {
    case TypeTokenEnum.Refresh:
      signature = refreshSignature;
      break;

    default:
      signature = accessSignatuer;
      break;
  }
  return signature;
};

export const decodeToken = async ({
  token = {},
  tokenType = TypeTokenEnum.Access,
} = {}) => {
  const decoded = jwt.decode(token);

  if (!decoded?.aud?.length) {
    throw BadRequestException({ message: "Invalid token format" });
  }

  const [tokenApproch, level] = decoded.aud || []; // 0 or 1

  if (tokenType !== tokenApproch) {
    throw ConflictException({
      message: `Unexpected token type ${tokenApproch} we expected ${tokenType}`,
    });
  }

  if (
    decoded.jti &&
    (await get(revokeTokenKey({ userId: decoded.UserID, jti: decoded.jti })))
  ) {
    throw UnauthorizedException({ message: "invalid login session" });
  }

  const secret = await getTokenSignature({ tokenType: tokenApproch, level });

  const verfied = jwt.verify(token, secret);

  const user = await UserModel.findById({ _id: verfied.UserID });

  if (!user) {
    throw NotFoundException({ message: "User not found" });
  }

  console.log({
    logout: user.changeCredentialTime?.getTime(),
    iat: decoded.iat * 1000,
  });
  if (
    user.changeCredentialTime &&
    user.changeCredentialTime?.getTime() >= decoded.iat * 1000
  ) {
    throw UnauthorizedException({ message: "invalid login session" });
  }

  return { user, decoded };
};

export const createLoginCredential = async (user, issuer) => {
  const jwtid = randomUUID();
  const { accessSignatuer, refreshSignature } = await detectSignatureLevel({
    Level: user.role,
  });
  const payload = {
    UserID: user._id,
  };

  const accessToken = await genrateToken({
    payload,
    secret: accessSignatuer,
    options: {
      issuer,
      audience: [TypeTokenEnum.Access, user.role],
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
      jwtid,
    },
  });
  const refreshToken = await genrateToken({
    payload,
    secret: refreshSignature,
    options: {
      issuer,
      audience: [TypeTokenEnum.Refresh, user.role],
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
      jwtid,
    },
  });
  return { accessToken, refreshToken };
};
