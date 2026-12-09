const dotenv = require("dotenv");
dotenv.config();

const app = require("./Src/app");
const connectDB = require("./Src/config/db");

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

start();
