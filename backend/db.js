const mongoose = require('mongoose');

const connectToMongo = async () => {
    const mongoURI = process.env.MONGO_URI;
    if (!mongoURI) {
        throw new Error('MONGO_URI must be configured in backend/.env.');
    }

    await mongoose.connect(mongoURI);
    console.log('Connected to Mongo Successfully');
};

module.exports = connectToMongo;