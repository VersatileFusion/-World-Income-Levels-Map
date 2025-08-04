const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

console.log("🔧 MongoDB Setup Script");
console.log("=======================\n");

// Default local MongoDB connection string
const localMongoURI = "mongodb://localhost:27017/mapapp";

// Check if .env file exists
const envPath = path.join(__dirname, ".env");
if (!fs.existsSync(envPath)) {
  console.log("📝 Creating .env file...");
  const envContent = `# MongoDB Connection String
# For local MongoDB (default)
MONGODB_URI=${localMongoURI}

# For MongoDB Atlas (uncomment and replace with your connection string)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mapapp

# Server Port
PORT=3000

# Environment
NODE_ENV=development
`;

  fs.writeFileSync(envPath, envContent);
  console.log("✅ .env file created successfully!\n");
} else {
  console.log("✅ .env file already exists\n");
}

// Test MongoDB connection
async function testConnection() {
  console.log("🔍 Testing MongoDB connection...");

  try {
    await mongoose.connect(localMongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // 5 second timeout
    });

    console.log("✅ Successfully connected to local MongoDB!");
    console.log("📍 Database: mapapp");
    console.log("🌐 Connection: mongodb://localhost:27017/mapapp\n");

    // Test creating a collection
    const testCollection = mongoose.connection.collection("test");
    await testCollection.insertOne({
      test: "connection",
      timestamp: new Date(),
    });
    console.log("✅ Database write test successful!");

    // Clean up test data
    await testCollection.deleteOne({ test: "connection" });
    console.log("✅ Database cleanup successful!\n");
  } catch (error) {
    console.log("❌ Failed to connect to local MongoDB");
    console.log("Error:", error.message);
    console.log("\n🔧 Troubleshooting:");
    console.log("1. Make sure MongoDB is installed and running");
    console.log("2. Start MongoDB service: net start MongoDB");
    console.log("3. Or use MongoDB Atlas (cloud version)");
    console.log("4. Check if port 27017 is available\n");

    console.log("📋 Next steps:");
    console.log(
      "- Install MongoDB Community Server from: https://www.mongodb.com/try/download/community"
    );
    console.log("- Or use MongoDB Atlas (free): https://www.mongodb.com/atlas");
    console.log(
      "- Update the MONGODB_URI in .env file with your connection string\n"
    );
  } finally {
    await mongoose.disconnect();
  }
}

// Run the setup
testConnection();
