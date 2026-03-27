import {
  BadRequestException,
  decodeToken,
  ForbiddenException,
  TypeTokenEnum,
  UnauthorizedException,
} from "../common/index.js";
import { login } from "../module/auth/auth.service.js";

export const authintecation = (tokenType = TypeTokenEnum.Access) => {
  return async (req, res, next) => {
    const [schema, credential] = req.headers.authorization?.split(" ") || [];
    if (!schema || !credential) {
      throw UnauthorizedException({
        message: "missing authentication credentials",
      });
    }

    switch (schema) {
      case "Basic":
        const [email, password] = Buffer.from(credential, "base64")
          ?.toString()
          ?.split(":");
        await login(email, password, `${req.protocol}://${req.host}`);

        break;
      case "Bearer":
        const { user, decoded } = await decodeToken({
          token: credential,
          tokenType,
        });
        req.user = user;
        req.decoded = decoded;
        break;
      default:
        throw BadRequestException({ message: "Invalid authentication schema" });
    }
    next();
  };
};

export const authorization = (roleAccess = []) => {
  return async (req, res, next) => {
    if (!roleAccess.includes(Number(req.user?.role))) {
      // استخدمنا ?. للأمان
      throw ForbiddenException({ message: "You are not authorized" });
    }
    next();
  };
};
