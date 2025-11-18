const serviceRouter = require("express").Router();

const upload = require("../../Configuration/multerConfig");
const {
  getAllServices,
  createService,
  getActiveServices,
  getFeaturedServices,
  getServiceByID,
  updateService,
  deleteService,
} = require("./servicesController");

// Create service (with icon upload)
serviceRouter.post("/", upload.single("icon"), createService);

// Get all services without filters
serviceRouter.get("/", getAllServices);

// Get active services only
serviceRouter.get("/active", getActiveServices);

// Get featured services
serviceRouter.get("/featured", getFeaturedServices);

// Get all services with filters OR get by ID
serviceRouter.get("/:id", getServiceByID);

// Update service
serviceRouter.put("/:id", upload.single("icon"), updateService);

// Delete service
serviceRouter.delete("/:id", deleteService);

module.exports = serviceRouter;
