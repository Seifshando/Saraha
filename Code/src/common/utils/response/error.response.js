import multer from "multer";
import { NODE_ENV } from "../../../../config/config.service.js";

// general customized Error
export const ErrorResponse = ({
  message = "Fail",
  status = 400,
  extra = undefined,
} = {}) => {
  throw new Error(message, { cause: { status, extra } });
};

// error items templete
export const BadRequestException = ({
  message = "BadRequestException",
  extra = undefined,
} = {}) => {
  return ErrorResponse({ message, status: 400, extra });
};
export const UnauthorizedException = ({
  message = "BadRequestException",
  extra = undefined,
} = {}) => {
  return ErrorResponse({ message, status: 401, extra });
};
export const ForbiddenException = ({
  message = "BadRequestException",
  extra = undefined,
} = {}) => {
  return ErrorResponse({ message, status: 403, extra });
};
export const NotFoundException = ({
  message = "BadRequestException",
  extra = undefined,
} = {}) => {
  return ErrorResponse({ message, status: 404, extra });
};
export const ConflictException = ({
  message = "BadRequestException",
  extra = undefined,
} = {}) => {
  return ErrorResponse({ message, status: 409, extra });
};

// globalErrorHandling

export const globalErrorHandling = (error, req, res, next) => {
  let status = error?.cause?.status || 500;
  if (error instanceof multer.MulterError) {
    status = 400;
  }
  return res.status(status).json({
    error,
    error_message:
      status == 500
        ? "somthing went wrong"
        : (error?.message ?? "somthing went wrong"),
    stack: NODE_ENV == "development" ? error?.stack : undefined,
    extra: error?.cause?.extra || undefined,
  });
};
