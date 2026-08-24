const express = require("express");

const app = express();
const port = process.env.PORT || 3000;

app.get("/", (request, response) => {
  response.json({
    message: "GitOps Demo API by Minht ",
  });
});

app.get("/health", (request, response) => {
  response.json({
    status: "UP",
  });
});

app.get("/version", (request, response) => {
  response.json({
    version: process.env.APP_VERSION || "local",
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`API running on port ${port}`);
});
