const express = require('express')


const router = express.Router()

const UsuarioDao = require('../controllers/UsuarioController')


router.post('/', (req, res) => {
    UsuarioDao.criar(req, res)
})

router.get('/', (req, res) => {
    UsuarioDao.listar(req, res)
})

router.patch('/:id', (req, res) => {
    UsuarioDao.atualizar(req, res)
})

router.put('/:id', (req, res) => {
    UsuarioDao.substituir(req, res)
})

router.delete('/:id', (req, res) => {
    UsuarioDao.deletar(req, res)
})



module.exports = router