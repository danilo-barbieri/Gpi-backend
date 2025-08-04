const mongoose = require("mongoose")


const AdvertenciaSchema = new mongoose.Schema({
  motivo: String,
  tipo: { type: String, enum: ["Leve", "Média", "Grave"] },
  duracaoDias: { type: Number, default: null }, // null = interminada
  data: { type: Date, default: Date.now },
  responsavel: String
})


const AgenteSchema = new mongoose.Schema({
  nome: String,
  imagem: String,
  idJogo: String,
  cargo: String,
  grupamento: String,
  dataIngresso: Date,
  dataPromocao: Date,
  edital: String,
  advertencias: [AdvertenciaSchema],
  status: { type: String, enum: ['ativo', 'exonerado'], default: 'ativo' },
  dataExoneracao: Date,
  motivoExoneracao: String,
  exoneradoPor: String
})


module.exports = mongoose.model("Agente", AgenteSchema)

