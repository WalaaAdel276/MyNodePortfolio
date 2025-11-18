const express = require("express");
const projectRouter = express.Router();
const upload = require("../../Configuration/multerConfig");
const normalizeCategory = require('../../Utils/normalizeCategory');
const {
  createProject,
  getAllProjects,
  getFeaturedProjects,
  getCategories,
  getProjectsByCategory,
  getProjectById,
  updateProject,
  deleteProject,
  toggleFeatured,
} = require("./projectController");

// Upload configuration for multiple files
const uploadFields = upload.fields([
  { name: "image", maxCount: 1 }, // Main image
  { name: "images", maxCount: 5 }, // Additional images (max 5)
]);

// Create project
projectRouter.post("/", uploadFields, createProject);

// Get all projects (with filters)
projectRouter.get("/", getAllProjects);

// Get featured projects
projectRouter.get("/featured", getFeaturedProjects);

// Get all categories
projectRouter.get("/categories", getCategories);

// Get projects by category
projectRouter.get("/:category",normalizeCategory ,getProjectsByCategory);

// Get project by ID
projectRouter.get("/:id", getProjectById);

// Update project
projectRouter.put("/:id", uploadFields, updateProject);

// Delete project
projectRouter.delete("/:id", deleteProject);

// Toggle featured status
projectRouter.patch("/toggle-featured/:id", toggleFeatured);

module.exports = projectRouter;
