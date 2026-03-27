import { Router } from "express";
import {
  BadRequestException,
  decodeToken,
  fileFieldValidation,
  localMulter,
  SuccessResponse,
  TypeTokenEnum,
} from "../../common/index.js";
import {
  deleteAllMessages,
  deleteMessage,
  getMessage,
  getMessages,
  sendMessage,
} from "./message.service.js";
import * as validators from "./message.validation.js";
import { validation } from "../../middleware/validation.middleware.js";
import { authintecation } from "../../middleware/authentication.middleware.js";
const router = Router();

router.post(
  "/:receiverdId",
  async (req, res, next) => {
    if (req.headers.authorization) {
      const { user, decoded } = await decodeToken({
        token: req.headers.authorization.split(" ")[1],
        tokenType: TypeTokenEnum.Access,
      });
      req.user = user;
      req.decoded = decoded;
    }
    next();
  },
  localMulter({
    customPath: "Messages",
    maxSize: 3,
    validation: fileFieldValidation.image,
  }).array("attachments", 2),
  validation(validators.sendMessage),

  async (req, res) => {
    if (!req.body?.content && !req.files?.length) {
      throw BadRequestException({
        message: "Validation error",
        extra: { key: "body", path: ["content"], message: "Missing content" },
      });
    }
    const Message = await sendMessage(
      req.params.receiverdId,
      req.body,
      req.files,
      req.user,
    );
    return SuccessResponse({ res, status: 201, data: { Message } });
  },
);

router.get("/allmessages", authintecation(), async (req, res) => {
  const Messages = await getMessages(req.user);
  return SuccessResponse({ res, data: { Messages } });
});

router.get(
  "/:messageId",
  authintecation(),
  validation(validators.getMessage),
  async (req, res) => {
    const Message = await getMessage(req.params.messageId, req.user);
    return SuccessResponse({ res, data: { Message } });
  },
);

router.delete("/allmessages", authintecation(), async (req, res) => {
  const Messages = await deleteAllMessages(req.user);
  return SuccessResponse({ res, data: { Messages } });
});

router.delete("/:messageId", authintecation(), async (req, res) => {
  const Message = await deleteMessage(req.params.messageId, req.user);
  return SuccessResponse({ res, data: { Message } });
});

export default router;
