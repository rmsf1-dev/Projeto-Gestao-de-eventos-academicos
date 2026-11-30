const express = require("express");
const cookieParser = require("cookie-parser");
const sequelize = require("./config/database");

require("./associacoes");
require("./atividade/modelo/Atividade");
require("./palestrante/modelo/palestrante");
require("./participante/modelo/Participante");
require("./evento/modelo/Evento");
require("./usuario/modelo/Usuario");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const declaracaoRoutes = require("./inscricao/rotas/declaracaoRoutes");
const participanteRoutes = require("./participante/routes/ParticipanteRoutes");
const palestranteRoutes = require("./palestrante/routes/palestranteRoutes");
const atividadeRoutes = require("./atividade/routes/Atividaderotas");
const inscricaoRoutes = require("./inscricao/rotas/IncricaoRoutes");
const eventoRoutes = require("./evento/rotas/EventoRoutes");
const usuarioRoutes = require("./usuario/routes/UsuarioRoutes");

app.use("/participantes", participanteRoutes);
app.use("/palestrantes", palestranteRoutes);
app.use("/atividades", atividadeRoutes);
app.use("/inscricoes", inscricaoRoutes);
app.use("/inscricao", declaracaoRoutes);
app.use("/eventos", eventoRoutes);
app.use("/usuarios", usuarioRoutes);

app.get("/", (req, res) => {
  res.send("servidor de gestão de eventos funcionando");
});

sequelize
  .sync()
  .then(() => {
    console.log("Banco conectado e tabelas sincronizadas");

    app.listen(3000, () => {
      console.log("Servidor rodando na porta 3000");
    });
  })
  .catch((error) => {
    console.log("Erro ao conectar com o banco", error.message);
  });
