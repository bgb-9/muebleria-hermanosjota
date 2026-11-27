const jwt = require("jsonwebtoken");
const User = require("../models/User");

const auth = async (req, res, next) => {
	try {
		const [tipo, token] = (req.headers.authorization || "").split(" ");

		if (tipo !== "Bearer" || !token) {
			return res.status(401).json({ error: "No autenticado: falta el token" });
		}

		const payload = jwt.verify(token, process.env.JWT_SECRET);
		const user = await User.findById(payload.id);

		if (!user) {
			return res.status(401).json({ error: "El usuario del token ya no existe" });
		}

		req.user = user;
		next();
	} catch (error) {
		if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
			return res.status(401).json({ error: "Token inválido o vencido" });
		}
		next(error);
	}
};

module.exports = auth;