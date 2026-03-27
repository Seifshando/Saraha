import joi from "joi";
import { Types } from "mongoose";

export const generalValidationFields = {
  otp: joi.string().pattern(new RegExp(/^\d{6}$/)),
  username: joi
    .string()
    .pattern(new RegExp("^[A-Z][a-z]{1,24}\\s[A-Z]{1}[a-z]{1,24}$"))
    .required()
    .min(3)
    .max(30),
  phone: joi.string().pattern(new RegExp("^(01|\\+201|00201)(0|1|2|5)\\d{8}$")),

  email: joi
    .string()
    .pattern(new RegExp("^[\\w]{1,100}@(gmail|yahoo)(.com|.net|.org|.edu)$"))
    .email({
      minDomainSegments: 2,
      maxDomainSegments: 3,
      tlds: { allow: ["com", "net", "org", "edu"] },
    }),
  password: joi
    .string()
    .pattern(new RegExp("^(?=.*[A-Za-z])(?=.*\\d)(?=.*\\W).{6,16}$"))
    .required()
    .min(5)
    .max(30),
  confirmPassword: function (path = "password") {
    return joi
      .string()
      .valid(joi.ref(path))
      .messages({
        "any.only": `Confirm password does not match with ${path}`,
      });
  },

  file: function (validation) {
    return joi
      .object()
      .keys({
        fieldname: joi.string().required(),
        originalname: joi.string().required(),
        encoding: joi.string().required(),
        mimetype: joi
          .string()
          .valid(...Object.values(validation))
          .required(),
        path: joi.string().required(), // ده أهم فيلد لأنه لينك الصورة على Cloudinary
        size: joi.number().required(),
        // الفيلدات دي كانت إجبارية زمان، دلوقتي هنخليها Optional عشان الـ Validation ميفشلش
        filename: joi.string().optional(),
        destination: joi.string().optional(),
      })
      .unknown(true)
      .required();
  },

  id: joi.string().custom((value, helper) => {
    return Types.ObjectId.isValid(value)
      ? true
      : helper.message("Invalid objectId");
  }),
};
