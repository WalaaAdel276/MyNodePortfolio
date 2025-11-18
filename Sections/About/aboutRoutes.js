const aboutRouter = require("express").Router();
const upload = require("../../Configuration/multerConfig");
const {
  getAbout,
  createAbout,
  updateAbout,
  deleteAbout,
  getAboutByID,
} = require("./aboutController");

aboutRouter.get("/", getAbout);
aboutRouter.post("/", upload.single("image"), createAbout);
aboutRouter.get("/:id", getAboutByID);
aboutRouter.put("/:id", upload.single("image"), updateAbout);
aboutRouter.delete("/:id", deleteAbout);

module.exports = aboutRouter;
