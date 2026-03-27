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
  localMulter({
    customPath: "user/profile",
    validation: [...fileFieldValidation.image, ...fileFieldValidation.video],
    maxSize: 10,
  }).single("attachment"),
  validation(validators.profileImage),
  async (req, res, next) => {
    const account = await profileImage(req.file, req.user);
    return SuccessResponse({ res, data: { account } });
  },
);

router.patch(
  "/profile-cover-image",
  authintecation(),
  localMulter({
    customPath: "user/profile",
    validation: [...fileFieldValidation.image, ...fileFieldValidation.video],
    maxSize: 10,
  }).array("attachments", 2),
  async (req, res, next) => {
    const account = await profileCoverImage(req.files, req.user);
    return SuccessResponse({ res, data: { account } });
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
