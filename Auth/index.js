// Auth Module - Exports all auth-related files
const User = require('./models/userModel');
const userController = require('./controllers/userAuth');
const userRoutes = require('./routes/userRoutes');

module.exports = {
    User,
    userController,
    userRoutes
};


