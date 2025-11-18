const fs = require('fs');
const path = require('path');

/**
 * Delete a file from the filesystem
 * @param {string} filePath - Path to the file to delete
 */
const deleteFile = (filePath) => {
  if (!filePath) return;

  // Don't delete if it's a URL (http/https)
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return;
  }

  try {
    // Normalize the path
    const fullPath = path.isAbsolute(filePath) 
      ? filePath 
      : path.join(__dirname, '..', filePath);

    // Check if file exists and delete it
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      console.log(`Deleted file: ${fullPath}`);
    }
  } catch (error) {
    console.error(`Error deleting file ${filePath}:`, error.message);
  }
};

/**
 * Delete multiple files
 * @param {string[]} filePaths - Array of file paths to delete
 */
const deleteFiles = (filePaths) => {
  if (!Array.isArray(filePaths)) return;
  filePaths.forEach(filePath => deleteFile(filePath));
};

module.exports = { deleteFile, deleteFiles };