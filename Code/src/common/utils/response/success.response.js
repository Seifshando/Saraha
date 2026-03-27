export const SuccessResponse = ({
  res,
  message = "Done",
  status = 200,
  data = undefined,
} = {}) => {
  return res.status(status).json({ status, message, data });
};
