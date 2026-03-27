import { NotFoundException } from "../../common/index.js";
import {
  create,
  deleteMany,
  find,
  findOne,
  findOneAndDelete,
} from "../../DB/db.repository.js";
import { MessageModel, UserModel } from "../../DB/index.js";

export const sendMessage = async (
  receiverdId,
  { content = undefined } = {},
  files,
  user,
) => {
  const account = await findOne({
    model: UserModel,
    filter: {
      _id: receiverdId,
      confirmEmail: { $exists: true },
    },
  });
  if (!account) {
    throw NotFoundException({ message: "Fail to find matched receiverdId" });
  }

  const message = await create({
    model: MessageModel,
    data: {
      receiverdId,
      content,
      attachments: files.map((file) => file.finalPath),
      senderId: user ? user._id : undefined,
    },
  });

  return message;
};

export const getMessage = async (messageId, user) => {
  const message = await findOne({
    model: MessageModel,
    filter: {
      _id: messageId,
      $or: [{ receiverdId: user._id }, { senderId: user._id }],
    },
    select: "-senderId",
  });
  if (!message) {
    throw NotFoundException({
      message: "Invalid message or you are unauthorized",
    });
  }

  return message;
};

export const getMessages = async (user) => {
  const messages = await find({
    model: MessageModel,
    filter: {
      $or: [{ receiverdId: user._id }, { senderId: user._id }],
    },
    select: "-senderId",
  });

  if (!messages) {
    throw NotFoundException({
      message: "No messages to get or you are unauthorized",
    });
  }

  return messages;
};

export const deleteMessage = async (messageId, user) => {
  const message = await findOneAndDelete({
    model: MessageModel,
    filter: {
      _id: messageId,
      receiverdId: user._id,
    },
    select: "-senderId",
  });

  if (!message) {
    throw NotFoundException({
      message: "Invalid message or you are unauthorized",
    });
  }

  return message;
};

export const deleteAllMessages = async (user) => {
  const messages = await deleteMany({
    model: MessageModel,
    filter: {
      receiverdId: user._id,
    },
    select: "-senderId",
  });

  if (!messages.deletedCount) {
    throw NotFoundException({
      message: "No messages to delete or you are unauthorized",
    });
  }

  return messages;
};
