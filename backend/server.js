require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const logger = require("./middleware/logger");
const productosRouter = require("./routes/productos");
const authRouter = require("./routes/auth");
const pedidosRouter = require("./routes/pedidos");

if (!process.env.JWT_SECRET) {
	console.error("Falta la variable de entorno JWT_SECRET");
	process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use(logger);

// Rutas
app.use("/api/productos", productosRouter);
app.use("/api/auth", authRouter);
app.use("/api/pedidos", pedidosRouter);

// Manejador de 404 (ninguna ruta anterior coincidió)
app.use((req, res) => {
	res.status(404).json({ error: "Ruta no encontrada" });
});

// Manejador de errores centralizado
app.use((err, req, res, next) => {
	if (err.name === "ValidationError") {
		return res.status(400).json({ error: err.message });
	}
	if (err.code === 11000) {
		return res.status(409).json({ error: "Ya existe un registro con esos datos" });
	}
	if (err.type === "entity.parse.failed") {
		return res.status(400).json({ error: "El cuerpo de la petición no es un JSON válido" });
	}
	console.error(err.stack);
	res.status(500).json({ error: "Error interno del servidor" });
});

connectDB().then(() => {
	app.listen(PORT, () => {
		console.log(`Servidor corriendo en http://localhost:${PORT}`);
	});
});