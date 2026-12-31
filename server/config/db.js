const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Keep the database explicit so the project always uses the
    // intended KindLink database even when the Atlas URI has no path.
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      dbName: process.env.MONGO_DB_NAME || "kindlink"
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database Name: ${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error("KindLink requires a working MongoDB connection for live data.");
    // Keep the server process alive so the health endpoint reports the database state.
  }
};

module.exports = connectDB;
