const mongoose = require("mongoose");
const DB_URI = "mongodb://localhost:27017/myPortfolio";
const Options = {};
const dbConnection = async () => {
  try {
    const connect = await mongoose.connect(DB_URI, Options);
    console.log('✅ MongoDB Connected on: 27017');
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${err.message}`);
   
    process.exit(1);
  }
};
module.exports = dbConnection;