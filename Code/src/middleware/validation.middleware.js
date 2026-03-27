import { BadRequestException } from "../common/index.js";

export const validation = (schema) => {
  return (req, res, next) => {
    const errors = [];
    for (const key of Object.keys(schema) || []) {
      let DataTovalidate = req[key];

      if (key === "file") DataTovalidate = req.file;
      if (key === "files") DataTovalidate = req.files;

      const validationResult = schema[key].validate(DataTovalidate, {
        abortEarly: false,
      });

      if (validationResult.error) {
        errors.push({
          key,
          details: validationResult.error.details.map((ele) => {
            return { path: ele.path, message: ele.message };
          }),
        });
      }
    }
    if (errors.length) {
      throw BadRequestException({
        message: "Validation error",
        extra: errors,
      });
    }
    next();
  };
};
