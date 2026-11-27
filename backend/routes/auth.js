const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

const firmarToken = (user) =>
	jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Solo estos datos salen hacia el cliente: nunca el hash
const datosPublicos = (user) => ({
	id: user._id,
	nombre: user.nombre,
	email: user.email,
	role: user.role
});

// POST /api/auth/registro
router.post("/registro", async (req, res, next) => {
	try {
		const nombre = String(req.body.nombre || "").trim();
		const email = String(req.body.email || "").toLowerCase().trim();
		const password = req.body.password;

		if (!nombre || !email || !password) {
			return res.status(400).json({ error: "Nombre, email y contraseña son obligatorios" });
		}
		if (typeof password !== "string" || password.length < 6) {
			return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" });
		}
		if (await User.findOne({ email })) {
			return res.status(409).json({ error: "Ya existe una cuenta con ese email" });
		}

		const passwordHash = await bcrypt.hash(password, 10);
		const user = await User.create({ nombre, email, password: passwordHash });

		res.status(201).json({ token: firmarToken(user), user: datosPublicos(user) });
	} catch (error) {
		next(error);
	}
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
	try {
		const email = String(req.body.email || "").toLowerCase().trim();
		const password = req.body.password;

		if (!email || typeof password !== "string" || !password) {
			return res.status(400).json({ error: "Email y contraseña son obligatorios" });
		}

		// Hay que pedir el password explícitamente porque tiene select: false
		const user = await User.findOne({ email }).select("+password");
		const coincide = user ? await bcrypt.compare(password, user.password) : false;

		// Mismo mensaje si falla el email o la contraseña, para no dar pistas
		if (!coincide) {
			return res.status(401).json({ error: "Credenciales inválidas" });
		}

		res.json({ token: firmarToken(user), user: datosPublicos(user) });
	} catch (error) {
		next(error);
	}
});

// GET /api/auth/me → el frontend lo usa al recargar para recuperar la sesión
router.get("/me", auth, (req, res) => {
	res.json({ user: datosPublicos(req.user) });
});

module.exports = router;