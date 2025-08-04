const mongoose = require("mongoose")

const usuarioSchema = new mongoose.Schema({
  imagem: String,
  nome: String,
  idJogo: String,
  email: String,
  senha: String,
  cargo: String,
  grupamento: String
})

cursosConcluidos: [
  {
    cursoId: String,
    dataConclusao: Date,
    certificado: String // caminho do PDF
  }
]

module.exports = mongoose.model("Usuario", usuarioSchema)
