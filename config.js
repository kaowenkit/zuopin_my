// config.js
module.exports = {
    session: {
        secret: process.env.SESSION_SECRET || 'my_data',
        cookie: { maxAge: 999999900 },
        resave: false,
        saveUninitialized: true
    },
    upload: {
        dest: './public/uploads',
        allowedExtensions: ['.xlsx']
    },
    pagination: {
        itemsPerPage: 5
    },
    security: {
        saltRounds: 10
    }
};