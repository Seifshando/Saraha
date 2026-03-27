export const findOne = async ({
  model = "",
  select = "",
  filter = {},
  options = {},
} = {}) => {
  const doc = model.findOne(filter).select(select);
  // if (options.lean) {
  //   doc.lean()
  // }
  // if (options.populate) {
  //   doc.populate()
  // }

  return await doc.exec();
};

export const find = async ({
  model = "",
  select = "",
  filter = {},
  options = {},
} = {}) => {
  const doc = model.find(filter).select(select);
  // if (options.lean) {
  //   doc.lean()
  // }
  // if (options.populate) {
  //   doc.populate()
  // }

  return await doc.exec();
};

export const findOneAndDelete = async ({
  model = "",
  select = "",
  filter = {},
  options = {},
} = {}) => {
  const doc = model.findOneAndDelete(filter).select(select);
  // if (options.lean) {
  //   doc.lean()
  // }
  // if (options.populate) {
  //   doc.populate()
  // }

  return await doc.exec();
};

export const deleteMany = async ({
  model = "",
  select = "",
  filter = {},
  options = {},
} = {}) => {
  const doc = model.deleteMany(filter).select(select);
  // if (options.lean) {
  //   doc.lean()
  // }
  // if (options.populate) {
  //   doc.populate()
  // }

  return await doc.exec();
};

export const create = async ({
  model = "",
  data = [{}],
  options = { validateBeforeSave: true },
} = {}) => {
  const docs = Array.isArray(data) ? data : [data];

  return await model.create(docs, options);
};

export const updateOne = async ({
  model = "",
  filter = {},
  data = {},
  options = {},
} = {}) => {
  const result = await model.updateOne(filter, data, options);

  return result;
};

export const findOneAndUpdate = async ({
  model = "",
  filter = {},
  data = {},
  options = { new: true, runValidators: true },
  select = {}
} = {}) => {
  const result = await model.findOneAndUpdate(filter, data, options).select(select);

  return result;
};
