const express = require("express");
const path = require("path");
const fs = require("fs");

const router = express.Router();
const UsuarioController = require("../controllers/UsuarioController");

// Página de login
router.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "../views/login.html"));
});

// Página do menu
router.get("/menu", (req, res) => {
  if (req.cookies.logado !== "true" || !req.cookies.usuario) {
    return res.redirect("/usuarios/login");
  }

  fs.readFile(
    path.join(__dirname, "../views/menu.html"),
    "utf8",
    (erro, html) => {
      if (erro) {
        return res.status(500).send("Erro ao carregar o menu.");
      }

      const email = req.cookies.usuario;
      res.send(html.replace("__EMAIL__", email));
    },
  );
});

// Realizar login
router.post("/login", UsuarioController.login);

// Sair do sistema
router.post("/sair", (req, res) => {
  res.clearCookie("usuario");
  res.clearCookie("logado");
  res.redirect("/usuarios/login");
});

module.exports = router;
