const { errorResponse } = require('../utils/responseFormat');

const notFound = (req, res, next) => {
    res.status(404).json(errorResponse(`Route ${req.originalUrl} not found`, 404));
};

module.exports = notFound;

