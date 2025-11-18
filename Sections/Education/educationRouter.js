const educationRouter = require("express").Router();

const upload = require("../../Configuration/multerConfig");
const {
  getEducation,
  createEducation,
  getEducationByID,
  updateEducation,
  deleteEducation,
} = require("./educationController");

// GET all education records
educationRouter.get("/", getEducation);
// POST create new education record
educationRouter.post("/", upload.none(), createEducation);
// GET education by ID
educationRouter.get("/:id", getEducationByID);

// PUT update education record
educationRouter.put("/:id", upload.none(), updateEducation);

// DELETE education record
educationRouter.delete("/:id", deleteEducation);

module.exports = educationRouter;
