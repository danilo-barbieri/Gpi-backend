const express = require("express")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt")
const Usuario = require("../models/Usuario")
const router = express.Router()

// Login
router.post("/login", async (req, res) => {
  const { email, senha } = req.body
  const usuario = await Usuario.findOne({ email })

  if (!usuario || !(await bcrypt.compare(senha, usuario.senha)))
    return res.status(401).json({ error: "Credenciais inválidas" })

  const token = jwt.sign({ id: usuario._id, cargo: usuario.cargo, nome: usuario.nome }, "segredo_jwt", {
    expiresIn: "1d"
  })

  res.json({ token, usuario: { nome: usuario.nome, cargo: usuario.cargo } })
})

// Criar usuário manual (temporário)
router.post("/register", async (req, res) => {
  const {  nome,
    email,
    senha,
    cargo,
    imagem,
    idJogo,
    grupamento } = req.body
  const senhaHash = await bcrypt.hash(senha, 10)
  const novo = new Usuario({ nome, email, senha: senhaHash, cargo,imagem, idJogo, grupamento })
  await novo.save()
  res.status(201).json({ ok: true })
})

module.exports = router
