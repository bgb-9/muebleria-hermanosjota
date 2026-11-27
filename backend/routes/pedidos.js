const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Pedido = require("../models/Pedido");
const auth = require("../middleware/auth");

const router = express.Router();

// Todas las rutas de pedidos exigen sesión iniciada
router.use(auth);

// POST /api/pedidos → crea un pedido a nombre del usuario autenticado
router.post("/", async (req, res, next) => {
	try {
		const { items } = req.body;

		if (!Array.isArray(items) || items.length === 0) {
			return res.status(400).json({ error: "El pedido debe tener al menos un producto" });
		}

		// Validar el formato y sumar cantidades si un producto viene repetido
		const cantidades = new Map();
		for (const item of items) {
			const cantidad = Number(item?.cantidad);
			if (!mongoose.isValidObjectId(item?.productoId)) {
				return res.status(400).json({ error: "Hay un producto con id inválido" });
			}
			if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) {
				return res.status(400).json({ error: "La cantidad debe ser un entero entre 1 y 99" });
			}
			const id = String(item.productoId);
			cantidades.set(id, (cantidades.get(id) || 0) + cantidad);
		}

		const productos = await Product.find({ _id: { $in: [...cantidades.keys()] } });
		if (productos.length !== cantidades.size) {
			return res.status(404).json({ error: "Alguno de los productos ya no existe" });
		}

		// Nombres, precios y total salen de la base, nunca del cliente
		const lineas = productos.map((p) => ({
			producto: p._id,
			nombre: p.nombre,
			precio: p.precio,
			cantidad: cantidades.get(String(p._id))
		}));
		const total = lineas.reduce((suma, l) => suma + l.precio * l.cantidad, 0);

		const pedido = await Pedido.create({ usuario: req.user._id, items: lineas, total });
		res.status(201).json(pedido);
	} catch (error) {
		next(error);
	}
});

// GET /api/pedidos/mis-pedidos → pedidos del usuario logueado, los más nuevos primero
router.get("/mis-pedidos", async (req, res, next) => {
	try {
		const pedidos = await Pedido.find({ usuario: req.user._id }).sort({ createdAt: -1 });
		res.json(pedidos);
	} catch (error) {
		next(error);
	}
});

module.exports = router;