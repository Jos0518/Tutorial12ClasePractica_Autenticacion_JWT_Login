const dotenv = require("dotenv");
const envFile = process.env.NODE_ENV === "production" ? ".env.production" : ".env.development";
dotenv.config({path: envFile});

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

var corsOptions ={
    origin: "http://localhost:8081"
};

app.use(cors(corsOptions));

app.post("/api/pago/webhook", express.raw({type:"application/json"}),
require("./app/controllers/pago.controller.js").webhook
);

app.use(bodyParser.json());

app.use(bodyParser.urlencoded({extended: true}));

const db =require("./app/models");
db.sequelize.sync();
// // Si necesitas recrear las tablas desde cero (¡cuidado, borra los datos!):
// db.sequelize.sync({ force: true }).then(() => {
//   console.log("Drop and re-sync db.");
// });

// Ruta simple de prueba
app.get("/", (req,res) =>{
    res.json({message: "UMG Web Application", ambiente: process.env.NODE_ENV || "development"});
});

require("./app/routes/cliente.routes")(app);
require("./app/routes/auth.route")(app);
require("./app/routes/pago.route")(app);
// Si agregas más recursos (ej. tutorial), regístralos igual:
// require("./app/routes/tutorial.route")(app);

// A partir del Paso 12 y 13 también registrarás aquí:
// require("./app/routes/auth.route")(app);
// require("./app/routes/pago.route")(app);

// Set port, listen for requests
const PORT = process.env.PORT || 8081;
app.listen(PORT, ()=>{
    console.log(`Server is running on port ${PORT} [ambiente: ${process.env.NODE_ENV || "development"}].`);
});