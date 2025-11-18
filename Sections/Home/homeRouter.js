const {
  getHome,
  createHome,
  updateHome,
  deleteHome,
} = require("./homeController");

const upload = require("../../Configuration/multerConfig");
const homeRouter = require("express").Router();
homeRouter.get("/", getHome);
homeRouter.post(
  "/",
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "backgroundImage", maxCount: 1 },
  ]),
  createHome
);
homeRouter.put(
  "/:id",
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "backgroundImage", maxCount: 1 },
  ]),
  updateHome
);
homeRouter.delete("/:id", deleteHome);

module.exports = homeRouter;
