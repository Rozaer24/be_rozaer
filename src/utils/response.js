const sendResponse = {
  success: (res, statusCode = 200, message = 'Success', data = null) => {
    return res.status(statusCode).json({
      status: 'success',
      message,
      data
    });
  },

  error: (res, statusCode = 500, message = 'Error', errors = null) => {
    return res.status(statusCode).json({
      status: 'error',
      message,
      ...(errors && { errors })
    });
  },

  paginated: (res, statusCode = 200, data, pagination) => {
    return res.status(statusCode).json({
      status: 'success',
      data,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        totalPages: pagination.totalPages,
        totalItems: pagination.totalItems
      }
    });
  }
};

module.exports = sendResponse;
