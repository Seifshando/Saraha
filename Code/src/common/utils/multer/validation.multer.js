import joi from "joi";

export const fileFieldValidation = {
  image: ["image/jpeg", "image/jpg", "image/png"],
  video: ["video/mp4"],
};

export const fileFilter = (validation = []) => {
  return (req, file, cb) => {
    console.log(file.mimetype);
    if (!validation.includes(file.mimetype)) {
      return cb(
        new Error("Invalid file format", { cause: { status: 400 } }),
        false,
      );
    }
    return cb(null, true);
  };
};


