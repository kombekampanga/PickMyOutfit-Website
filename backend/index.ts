import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";

const app = express();
const PORT = process.env.PORT || 5000;
// When running with ts-node, __dirname is the backend folder so uploads is at "./uploads"
// When compiled to dist/, __dirname is "backend/dist/" so uploads is at "../uploads"
const UPLOADS_DIR = fs.existsSync(path.join(__dirname, "uploads"))
  ? path.join(__dirname, "uploads")
  : path.join(__dirname, "..", "uploads");

app.use(cors());
app.use(express.json());

// Serve static files
app.use("/images", express.static(UPLOADS_DIR));

app.get("/getExistingWardrobe", async (req, res) => {
  const directoryPath = UPLOADS_DIR;

  // Create the uploads folder if it doesn't exist yet (e.g. on a fresh deploy)
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }

  try {
    const isFile = (fileName: fs.PathLike) => {
      return fs.lstatSync(fileName).isFile();
    };

    const files = fs.readdirSync(directoryPath).filter((file) => {
      const fullPath = path.join(directoryPath, file)
      return isFile(fullPath) // make sure only files are returned not folders
    })

    res.status(200).json(files); // Return the file names in the response
  } catch (error) {
    console.error('Error reading directory:', error);
    res.status(500).send('Error reading directory');
  }
});

app.get("/wardrobe/:imageName", (req, res) => {
  const { imageName } = req.params;  // Extract the imageName from the URL parameter

  const imagePath = path.join(UPLOADS_DIR, imageName);

  // Check if the file exists
  if (fs.existsSync(imagePath)) {
    // If the file exists, send it as a static file
    res.sendFile(imagePath);
  } else {
    // If the file doesn't exist, send a 404 error
    res.status(404).send("Image not found");
  }
});

app.post("/rename-file", (req, res) => {
  const currentFileName = req.body.currentFileName;
  const newFileName = req.body.newFileName;

  if (currentFileName === undefined || currentFileName === null || currentFileName.trim() === '' 
    || newFileName === undefined || newFileName === null || newFileName.trim() === '') {
   res.status(400).send("Both currentFileName and newFileName are required");
   return;
  }

  const currentPath = path.join(UPLOADS_DIR, currentFileName);
  const newPath = path.join(UPLOADS_DIR, newFileName);

  fs.rename(currentPath, newPath, (err) => {
    if (err) {
      console.error("Error renaming file:", err);
      res.status(500).send("Error renaming file");
      return;
    }
    res.send("File renamed successfully");
  });
});

app.post("/upload", (req, res) => {
  const { fileNames } = req.body;

  if (!fileNames || !Array.isArray(fileNames)) {
    res.status(400).send("Invalid file names");
    return;
  }

  // Save the file names to a folder (simulating saving)
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  fileNames.forEach((fileName: string) => {
    const filePath = path.join(UPLOADS_DIR, fileName);
    // Create dummy files (replace with actual saving if necessary)
    fs.writeFileSync(filePath, "");
  });

  // Return the first file's path
  const firstFileName = fileNames[0];
  res.json({ firstTopPath: firstFileName });
});


app.post("/write-file", (req, res) => {
    const { filename, content } = req.body;
  
    const filePath = path.join(__dirname, filename);
    fs.writeFile(filePath, content, (err) => {
      if (err) {
        console.error("Error writing file:", err);
        return res.status(500).send("Error writing file");
      }
      res.send("File written successfully");
    });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});