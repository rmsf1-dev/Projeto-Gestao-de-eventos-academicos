const Usuario = require("../modelo/Usuario");
const bcrypt = require("bcryptjs");

const UsuarioController = {
  login: async (req, res) => {
    try {
      const { email, senha } = req.body;

      const usuario = await Usuario.findOne({
        where: { email },
      });

      if (!usuario) {
        return res.send("E-mail ou senha incorretos.");
      }

      const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

      if (!senhaCorreta) {
        return res.send("E-mail ou senha incorretos.");
      }

      res.cookie("usuario", usuario.email, {
        httpOnly: true,
        maxAge: 3600000,
      });

      res.cookie("logado", "true", {
        httpOnly: true,
        maxAge: 3600000,
      });

      return res.redirect("/usuarios/menu");
    } catch (error) {
      console.log(error);
      res.status(500).send("Erro ao realizar login.");
    }
  },
};

module.exports = UsuarioController;
