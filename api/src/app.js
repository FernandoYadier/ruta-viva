const express = require("express");
const cors = require("cors");
const compression = require("compression");
const config = require("./config");
const rutas = require("./routes");
const { noEncontrada, manejarErrores } = require("./middlewares/errores");

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: config.corsOrigen }));
app.use(compression());
app.use(express.json({ limit: "10kb" }));

app.use((req, _res, next) => {
  req.body ??= {};
  next();
});

app.use("/api", rutas);
app.use(noEncontrada);
app.use(manejarErrores);

module.exports = app;
