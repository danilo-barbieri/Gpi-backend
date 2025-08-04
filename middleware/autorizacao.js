module.exports = function permitirCargos(...cargosPermitidos) {
  return (req, res, next) => {
    const cargo = req.usuario?.cargo;
    if (!cargo || !cargosPermitidos.includes(cargo)) {
      return res.status(403).json({ error: "Acesso negado" });
    }
    next();
  };
};
