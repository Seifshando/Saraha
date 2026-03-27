import joi from "joi";

export const fileFieldValidation = {
  image: ["image/jpeg", "image/jpg", "image/png"],
  video: ["video/mp4"],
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
        path: joi.string().required(), // ده اللينك بتاع Cloudinary
        size: joi.number().required(),
        // الفيلدات اللي تحت دي شيلنا منها الـ .required() أو شيلناها خالص
        // لأن Cloudinary مش بيبعتها دايماً بنفس الشكل
        filename: joi.string().optional(), 
        destination: joi.string().optional(),
      })
      .unknown(true) // السطر ده مهم جداً: بيخلي Joi يقبل أي فيلدات زيادة من غير ما يضرب Error
      .required();
  },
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


