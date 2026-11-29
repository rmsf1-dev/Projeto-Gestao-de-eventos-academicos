const express = require('express');
const router = express.Router();

const {
    gerarDeclaracao
} = require('../controllers/declaracaoController');

router.get('/:id/declaracao', gerarDeclaracao);

module.exports = router;