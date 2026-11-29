const express = require('express')


const router = express.Router()

const EventoDao = require('../controllers/EventoDAO')


router.post('/', (req, res) => {
    EventoDao.criar(req, res)
})

router.get('/', (req, res) => {
    EventoDao.listar(req, res)
})

router.patch('/:id', (req, res) => {
    EventoDao.atualizar(req, res)
})

router.put('/:id', (req, res) => {
    EventoDao.substituir(req, res)
})

router.delete('/:id', (req, res) => {
    EventoDao.deletar(req, res)
})



module.exports = router
