const experienceRouter = require("express").Router();
const upload = require("../../Configuration/multerConfig");
const {
  createExperience,
  getExperienceStats,
  getExperienceTimeline,
  getActiveExperiences,
  getCurrentExperiences,
  getExperiencesByCompany,
  getExperienceByID,
  updateExperience,
  deleteExperience,
  getAllExperiences,
} = require("./experienceController");

// Create experience (with optional company logo upload)
experienceRouter.post("/", upload.single("companyLogo"),createExperience);

// Get experience statistics
experienceRouter.get("/stats", getExperienceStats);

// Get experience timeline
experienceRouter.get("/timeline", getExperienceTimeline);

// Get active experiences only
experienceRouter.get("/active", getActiveExperiences);

// Get current experiences
experienceRouter.get("/current", getCurrentExperiences);

// Get experiences by company
experienceRouter.get("/company/:company", getExperiencesByCompany);
// Get all experiences with filters
experienceRouter.get("/all", getAllExperiences);
// Get  by ID
experienceRouter.get("/:id", getExperienceByID);

// Update experience
experienceRouter.put("/:id", upload.single("companyLogo"), updateExperience);

// Delete experience
experienceRouter.delete("/:id", deleteExperience);

module.exports = experienceRouter;
