import joi from "joi";
import { generalValidationFields } from "../../common/index.js";

export const loginSchema = {
  body: joi
    .object()
    .keys({
      email: generalValidationFields.email.required(),
      password: generalValidationFields.password.required(),
    })
    .required(),
};

export const signupSchema = {
  body: loginSchema.body
    .append()
    .keys({
      username: generalValidationFields.username.required(),
      confirmPassword: generalValidationFields
        .confirmPassword("password")
        .optional(),
      phone: generalValidationFields.phone.required(),
    })
    .required(),
};

export const resendConfirmEmailSchema = {
  body: joi
    .object()
    .keys({
      email: generalValidationFields.email.required(),
    })
    .required(),
};

export const confirmEmailSchema = {
  body: resendConfirmEmailSchema.body
    .append({
      otp: generalValidationFields.otp.required(),
    })
    .required(),
};

export const resetPasswordSchema = {
  body: confirmEmailSchema.body
    .append({
      password: generalValidationFields.password.required(),
      confirmPassword: generalValidationFields
        .confirmPassword("password")
        .required(),
    })
    .required(),
};
