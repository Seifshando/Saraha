import joi from "joi";
import {
  fileFieldValidation,
  generalValidationFields,
} from "../../common/index.js";

export const sendMessage = {
  body: joi.object({
    content: joi.string().min(1).max(10000),
  }),
  params: joi.object({
    receiverdId: generalValidationFields.id.required(),
  }),
  files: joi
    .array()
    .items(generalValidationFields.file(fileFieldValidation.image))
    .min(1)
    .max(2),
};

export const getMessage = {
  params: joi.object({
    messageId: generalValidationFields.id.required(),
  }),
};
