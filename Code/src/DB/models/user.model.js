import mongoose from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/index.js";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "firstName is required"],
      minLength: [2, "firstName must be at least 2 character"],
      maxLength: [25, "firstName maximum length is 25 character"],
    },
    lastName: {
      type: String,
      required: [true, "lastName is required"],
      minLength: [2, "lastName must be at least 2 character"],
      maxLength: [25, "lastName maximum length is 25 character"],
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    oldPasswords: [String],
    DOB: Date,
    gender: {
      type: String,
      enum: Object.values(GenderEnum),
      default: GenderEnum.male,
    },
    confirmEmail: Date,
    provider: {
      type: String,
      enum: Object.values(ProviderEnum),
      default: ProviderEnum.System,
    },
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      default: RoleEnum.User,
    },
    phone: {
      type: String,
      required: true,
    },
    profilePicture: {
      type: String,
    },
    profileCoverImage: [String],
    changeCredentialTime: Date,
  },
  {
    collection: "Route_Users",
    timestamps: true,
    strict: false,
    strictQuery: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

userSchema
  .virtual("username")
  .set(function (values) {
    const [firstName, lastName] = values.split(" ");
    this.set({ firstName, lastName });
  })
  .get(function () {
    return this.firstName + " " + this.lastName;
  });

export const UserModel =
  mongoose.models.User || mongoose.model("User", userSchema);
