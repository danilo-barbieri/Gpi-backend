const express = require("express");
const router = express.Router();

// ✅ IMPORTAÇÕES DOS MIDDLEWARES PRIMEIRO
const autenticar = require("../middleware/authMiddleware");
const permitirCargos = require("../middleware/autorizacao");

const Agente = require("../models/Agente");
const Exoneracao = require("../models/Exonerado");

const ordemCargos = [
  "Aluno ANP",
  "Papiloscopista",
  "Agente Administrativo",
  "Agente 3ª Classe",
  "Agente 2ª Classe",
  "Agente 1ª Classe",
  "Agente Especial",
  "Perito",
  "Escrivão",
  "Delegado",
  "Cordenador",
  "Corregedor",
  "Diretor",
  "Assesor Técnico",
  "Diretor-Geral"
];

// Obter todos os agentes ativos
router.get("/", async (req, res) => {
  try {
    const ativos = await Agente.find({ status: "ativo" });
    res.status(200).json(ativos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar agentes" });
  }
});

// Aplicar advertência
router.post(
  "/:id/advertencia",
  autenticar,
  permitirCargos("Delegado", "Cordenador", "Corregedor", "Diretor", "Assesor Técnico", "Diretor-Geral"),
  async (req, res) => {
    const { id } = req.params;
    const { motivo, tipo, duracaoDias, data, responsavel } = req.body;

    try {
      const agente = await Agente.findById(id);
      if (!agente) return res.status(404).json({ error: "Agente não encontrado" });

      const now = new Date();
      const advertenciasAtivas = agente.advertencias.filter((adv) => {
        if (adv.duracaoDias === null || adv.duracaoDias === undefined) return true;
        const dataExpiracao = new Date(adv.data);
        dataExpiracao.setDate(dataExpiracao.getDate() + Number(adv.duracaoDias));
        return dataExpiracao > now;
      });

      if (advertenciasAtivas.length >= 3) {
        return res.status(400).json({ error: "Limite de 3 advertências ativas atingido" });
      }

      agente.advertencias.push({
        motivo,
        tipo,
        duracaoDias: duracaoDias != null ? Number(duracaoDias) : null,
        data: data || new Date(),
        responsavel
      });

      await agente.save();
      res.status(200).json({ message: "Advertência aplicada com sucesso" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao aplicar advertência" });
    }
  }
);

// Exonerar agente
router.post(
  "/:id/exonerar",
  autenticar,
  permitirCargos("Delegado", "Cordenador", "Corregedor", "Diretor", "Assesor Técnico", "Diretor-Geral"),
  async (req, res) => {
    const { id } = req.params;
    const { motivo, responsavel } = req.body;

    try {
      const agente = await Agente.findById(id);
      if (!agente) return res.status(404).json({ error: "Agente não encontrado" });

      agente.status = "exonerado";
      agente.dataExoneracao = new Date();
      agente.motivoExoneracao = motivo;
      agente.exoneradoPor = responsavel;

      await agente.save();

      const novaExoneracao = new Exoneracao({
        agenteId: agente._id,
        nome: agente.nome,
        motivo,
        responsavel,
        dataExoneracao: new Date()
      });

      await novaExoneracao.save();
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(400).json({ error: "Erro ao exonerar" });
    }
  }
);

// Listar exonerados
router.get("/exonerados", async (req, res) => {
  try {
    const lista = await Exoneracao.find();
    res.json(lista);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar exonerados" });
  }
});

// Adicionar novo agente
router.post(
  "/",
  autenticar,
  permitirCargos("Delegado", "Cordenador", "Corregedor", "Diretor", "Assesor Técnico", "Diretor-Geral"),
  async (req, res) => {
    const agenteData = req.body;

    try {
      const novoAgente = new Agente(agenteData);
      await novoAgente.save();
      res.status(201).json(novoAgente);
    } catch (err) {
      console.error("Erro ao cadastrar agente:", err);
      res.status(400).json({ error: "Erro ao cadastrar agente", message: err.message });
    }
  }
);

// Promover agente
router.post(
  "/:id/promover",
  autenticar,
  permitirCargos("Delegado", "Cordenador", "Corregedor", "Diretor", "Assesor Técnico", "Diretor-Geral"),
  async (req, res) => {
    const agente = await Agente.findById(req.params.id);
    const indexAtual = ordemCargos.indexOf(agente.cargo);

    if (indexAtual < ordemCargos.length - 1) {
      agente.cargo = ordemCargos[indexAtual + 1];
      agente.dataUltimaPromocao = new Date().toISOString().split("T")[0];
      await agente.save();
      return res.json({ ok: true, novoCargo: agente.cargo });
    }

    res.status(400).json({ error: "Cargo já é o mais alto" });
  }
);

// Rebaixar agente
router.post(
  "/:id/rebaixar",
  autenticar,
  permitirCargos("Delegado", "Cordenador", "Corregedor", "Diretor", "Assesor Técnico", "Diretor-Geral"),
  async (req, res) => {
    const agente = await Agente.findById(req.params.id);
    const indexAtual = ordemCargos.indexOf(agente.cargo);

    if (indexAtual > 0) {
      agente.cargo = ordemCargos[indexAtual - 1];
      await agente.save();
      return res.json({ ok: true, novoCargo: agente.cargo });
    }

    res.status(400).json({ error: "Cargo já é o mais baixo" });
  }
);

// Obter agente por ID e limpar advertências expiradas
router.get("/:id", async (req, res) => {
  try {
    const agente = await Agente.findById(req.params.id);
    if (!agente) return res.status(404).json({ error: "Agente não encontrado" });

    const now = new Date();
    agente.advertencias = agente.advertencias.filter((adv) => {
      if (adv.duracaoDias === null) return true;
      const expira = new Date(adv.data);
      expira.setDate(expira.getDate() + adv.duracaoDias);
      return expira > now;
    });

    await agente.save();
    res.json(agente);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar agente" });
  }
});

module.exports = router;
