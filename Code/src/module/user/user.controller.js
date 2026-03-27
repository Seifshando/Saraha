import { Router } from "express";
import {
  GetUser,
  Logout,
  profileCoverImage,
  profileImage,
  routate_token,
  shareProfile,
  updatePassword,
} from "./user.service.js";
import {
  fileFieldValidation,
  localMulter,
  SuccessResponse,
  TypeTokenEnum,
} from "../../common/index.js";
import {
  authintecation,
  authorization,
} from "../../middleware/authentication.middleware.js";
import { endPoint } from "./user.authorization.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as validators from "./user.validation.js";
import { uploadCloud } from "../../common/utils/cloudinary.js";

const router = Router();

router.get(
  "/",
  authintecation(),
  authorization(endPoint.profile),
  async (req, res) => {
    const account = await GetUser(req.user);

    return SuccessResponse({ res, data: { account } });
  },
);

router.get("/:userId/share-profile", async (req, res) => {
  const account = await shareProfile(req.params.userId);
  return SuccessResponse({ res, data: { account } });
});

router.patch(
  "/profile-image",
  authintecation(),
  uploadCloud.single("image"),
  validation(validators.profileImage),
  async (req, res, next) => {
    const imageUrl = req.file.path;
    const account = await profileImage(imageUrl, req.user);
    return SuccessResponse({ res, data: { account, url: imageUrl } });
  },
);

router.patch(
  "/profile-cover-image",
  authintecation(),
  uploadCloud.array("attachments", 2),
  async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
      return next(
        new Error("Please upload at least one image", { cause: 400 }),
      );
    }

    const attachments = await profileCoverImage(req.files, req.user);

    return SuccessResponse({
      res,
      data: {
        message: "Images are being processed",
        urls: attachments,
      },
    });
  },
);

router.patch(
  "/update-password",
  authintecation(),
  validation(validators.updatePassword),
  async (req, res, next) => {
    const credentials = await updatePassword(
      req.body,
      req.user,
      `${req.protocol}://${req.host}`,
    );
    return SuccessResponse({ res, data: { ...credentials } });
  },
);

router.get(
  "/routate-token",
  authintecation(TypeTokenEnum.Refresh),
  authorization(endPoint.profile),
  async (req, res) => {
    const credentials = await routate_token(
      req.user,
      req.decoded,
      `${req.protocol}://${req.host}`,
    );
    return SuccessResponse({
      res,
      data: { ...credentials },
    });
  },
);

router.post("/logout", authintecation(), async (req, res, next) => {
  const status = await Logout(req.body, req.user, req.decoded);
  return SuccessResponse({ res, status });
});

export default router;
