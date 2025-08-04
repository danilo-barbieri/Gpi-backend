const mongoose = require("mongoose")

const exoneracaoSchema = new mongoose.Schema({
  agenteId: String,
  nome: String,
  dataExoneracao: Date,
  motivo: String,
  responsavel: String
})

module.exports = mongoose.model("Exoneracao", exoneracaoSchema)
