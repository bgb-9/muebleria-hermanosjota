const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
	{
		producto: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
		// Copia de nombre y precio al momento de comprar: si el producto cambia después, el pedido no
		nombre: { type: String, required: true },
		precio: { type: Number, required: true, min: 0 },
		cantidad: { type: Number, required: true, min: 1 }
	},
	{ _id: false }
);

const pedidoSchema = new mongoose.Schema(
	{
		usuario: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
		items: { type: [itemSchema], validate: (v) => v.length > 0 },
		total: { type: Number, required: true, min: 0 },
		estado: {
			type: String,
			enum: ["pendiente", "confirmado", "enviado", "entregado", "cancelado"],
			default: "pendiente"
		}
	},
	{ timestamps: true }
);

module.exports = mongoose.model("Pedido", pedidoSchema);