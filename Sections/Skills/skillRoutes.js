const skillRouter = require("express").Router();
const upload = require("../../Configuration/multerConfig");
const normalizeCategory = require("../../Utils/normalizeCategory");
const {
  createSkill,
  getAllSkills,
  getSkillStats,
  getSkillsGroupedByCategory,
  getCategories,
  getLevels,
  getSkillsByCategory,
  getSkillsByLevel,
  updateSkill,
  deleteSkill,
  getSkillByID,
} = require("./skillController");

// Create skill (with optional icon upload)
skillRouter.post("/", upload.single("icon"), createSkill);

// Get skill statistics
skillRouter.get("/stats", getSkillStats);

// Get skills grouped by category
skillRouter.get("/grouped", getSkillsGroupedByCategory);

// Get all categories
skillRouter.get("/categories", getCategories);

// Get all levels
skillRouter.get("/levels", getLevels);

// Get skills by category
skillRouter.get("/category/:category", getSkillsByCategory);

// Get skills by level
skillRouter.get("/level/:level", getSkillsByLevel);
skillRouter.get("/id/:id", getSkillByID);
skillRouter.get("/", getAllSkills);

// Update skill
skillRouter.put("/:id", upload.single("icon"), updateSkill);

// Delete skill
skillRouter.delete("/:id", deleteSkill);

module.exports = skillRouter;
