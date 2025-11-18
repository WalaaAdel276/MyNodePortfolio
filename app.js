const express = require("express");
const dbConnection = require("./Configuration/config");
const homeRouter = require("./Sections/Home/homeRouter");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const aboutRouter = require("./Sections/About/aboutRoutes");
const projectRouter = require("./Sections/Projects/projectRoutes");
const skillRouter = require("./Sections/Skills/skillRoutes");
const linkRouter = require("./Sections/Links/linksRoutes");
const serviceRouter = require("./Sections/Services/servicesRoutes");
const ContactRouter = require("./Sections/Contact/contactRoutes");
const experienceRouter = require("./Sections/Experience/experienceRoutes");
const educationRouter = require("./Sections/Education/educationRouter");

const port = 3000;
const app = express();
app.use(cors());
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:4200", // Your Angular app URL
    credentials: true,
  })
);
app.use(express.urlencoded({ extended: true }));
app.use("/files", express.static(path.join(__dirname, "uploads")));

dbConnection();
app.use("/api/portfolio/home", homeRouter);
app.use("/api/portfolio/about", aboutRouter);
app.use("/api/portfolio/project", projectRouter);
app.use("/api/portfolio/skill", skillRouter);
app.use("/api/portfolio/link", linkRouter);
app.use("/api/portfolio/services", serviceRouter);
app.use("/api/portfolio/contact", ContactRouter);
app.use("/api/portfolio/experiences", experienceRouter);
app.use("/api/portfolio/education", educationRouter);

app.get("/", (req, res) => res.send("Hello World ,This is my Root!"));
app.listen(port, () => console.log(`Example app listening on port ${port}!`));
