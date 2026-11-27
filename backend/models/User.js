const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
	{
		nombre: { type: String, required: true, trim: true },
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
			match: [/^\S+@\S+\.\S+$/, "Email inválido"]
		},
		// select: false evita que el hash viaje en las consultas por defecto
		password: { type: String, required: true, select: false },
		role: { type: String, enum: ["cliente", "admin"], default: "cliente" }
	},
	{ timestamps: true }
);

module.exports = mongoose.model("User", userSchema);