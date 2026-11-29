const Atividade = require('../modelo/Atividade.js')
const Palestra = require('../modelo/Palestra.js')
const Minicurso = require('../modelo/Minicurso.js')
const Inscricao = require('../../inscricao/modelo/Inscricao.js')
const Evento = require('../../evento/modelo/Evento.js')
const sequelize = require('../../config/database')
const {fn, col} = require('sequelize')



class AtividadeDAO {
    async criar(req, res) {
        try {
            const { nome,sala, data, carga_hr, vagas, atividade, horario, inscricoes, EventoId } = req.body


             if (nome===undefined||sala === undefined || data === undefined || carga_hr === undefined || vagas === undefined || atividade === undefined || horario === undefined || inscricoes === undefined) { // ! rejeita 0, mesmo que ele seja válido, por isso coloca undefined
                            return res.status(400).json({
                                erro: 'Todos os campos são obrigatórios!!'
                            })
            }

            if (EventoId === undefined || EventoId === null) {
                return res.status(400).json({
                    erro: 'O ID do evento é obrigatório'
                    })
                }

            const eventoExiste = await Evento.findByPk(EventoId)

            if (!eventoExiste) {
                return res.status(404).json({
                    erro: 'Evento não encontrado'
                })
            }

            let ClasseAtividade;

            if(atividade === 'Palestra'){
                ClasseAtividade = Palestra
            } else if(atividade === 'Minicurso'){
                ClasseAtividade = Minicurso
            } else{
                return res.status(400).json({
                    erro: 'Ativiade inválida'
                })
            }

            const atividadesExistentes = await Atividade.findAll({
                where: {
                    sala
                }
            })
            console.log('Atividades encontradas:', atividadesExistentes)
            console.log('Sala recebida:', sala)
            console.log('Data recebida:', data)
            
            //verifica o conflito de salas
            const conflito = atividadesExistentes.some(atividadeExistente => {


                if(atividadeExistente.data !== data){
                    return false
                }
            const horarioExistente = atividadeExistente.horario.split(':')
            const horarioNovo = horario.split(':')

            const inicioExistente = Number(horarioExistente[0]) * 60 + Number(horarioExistente[1])
            const inicioNovo = Number(horarioNovo[0]) * 60 + Number(horarioNovo[1])

            const fimExistente = inicioExistente + atividadeExistente.carga_hr * 60
            const fimNovo = inicioNovo + carga_hr * 60

            return inicioNovo < fimExistente && inicioExistente < fimNovo
        })

        if (conflito) {
            return res.status(409).json({
                erro: 'Já existe uma atividade nessa sala e nesse horário'
            })
        }
           
            
            const novaAtividade = new ClasseAtividade(nome, sala, data, carga_hr, vagas, horario)

           
            
            const evento = await Atividade.create({
                nome: novaAtividade.nome,
                sala: novaAtividade.sala, 
                data : novaAtividade.data, 
                carga_hr: novaAtividade.carga_hr, 
                vagas: novaAtividade.vagas, 
                horario: novaAtividade.horario,
                atividade,
                inscricoes,
                EventoId
            })


            return res.status(201).json(evento)
        } catch (error) {
            return res.status(500).json({
                erro: 'erro ao cadastrar uma atividade', mensagem: error.message
            })
        }
    }
    async listar(req, res) {
        try {
            const info = await Atividade.findAll()
            return res.status(200).json(info)
        } catch (error) {
            return res.status(500).json({ erro: 'erro ao listar Atividades', mensagem: error.message })
        }
    }

    async programacao(req, res){
        try{
            const atividades = await Atividade.findAll({
                order: [['data', 'ASC'], ['horario', 'ASC']]
            })

            const programacao = {}

            atividades.forEach(atividade => {
                const data = atividade.data
                const tipo = atividade.atividade
            

            if(!programacao[data]){
                programacao[data] = {
                    Palestra: [],
                    Minicurso: []

                }
            }

            programacao[data][tipo].push({
                id: atividade.id,
                nome: atividade.nome,
                horario: atividade.horario,
                sala: atividade.sala,
                carga_hr: atividade.carga_hr,
                vagas: atividade.vagas

            })
        })

            return res.status(200).json(programacao)
        }
        catch(error){

            return res.status(500).json({
                erro: 'Erro ao consultar programação',
                mensagem: error.message
            })
        }
    }

    async atualizar(req, res) {
        try {
            const atividadeA = await Atividade.findByPk(req.params.id)

            if (!atividadeA) {
                return res.status(404).json({
                    erro: 'atividade não cadastrada'
                })
            }
            
            const {nome, sala, data, carga_hr, vagas, horario, inscricoes, EventoId } = req.body

            if (EventoId === null) {
                return res.status(400).json({
                    erro: 'O ID do evento não pode ser nulo'
                })
            }


            if (EventoId !== undefined) {
                const eventoExiste = await Evento.findByPk(EventoId);

                if (!eventoExiste) {
                    return res.status(404).json({
                        erro: 'Evento não encontrado'
                    });
                }
            }


            const salaNova = sala ?? atividadeA.sala
            const dataNova = data ?? atividadeA.data
            const horarioNovo = horario ?? atividadeA.horario
            const cargaHrNova = carga_hr ?? atividadeA.carga_hr

            const houveMudancaNaProgramacao =
            salaNova !== atividadeA.sala ||
            dataNova !== atividadeA.data ||
            horarioNovo !== atividadeA.horario ||
            Number(cargaHrNova) !== Number(atividadeA.carga_hr)

            if(houveMudancaNaProgramacao){
                
                const atividadesExistentes = await Atividade.findAll({
                    where: {
                        sala: salaNova
                    }
                })


            


            const conflito = atividadesExistentes.some(atividadeExistente => {

                // ignora a própria atividade
                if (atividadeExistente.id === atividadeA.id) {
                    return false
                }

                // verifica se a data é a mesma
                if (atividadeExistente.data !== dataNova) {
                    return false
                }

                const horarioExistente = atividadeExistente.horario.split(':')
                const horarioAtualizado = horarioNovo.split(':')

                const inicioExistente = Number(horarioExistente[0]) * 60 + Number(horarioExistente[1])
                const inicioNovo = Number(horarioAtualizado[0]) * 60 + Number(horarioAtualizado[1])

                const fimExistente = inicioExistente + atividadeExistente.carga_hr * 60
                const fimNovo = inicioNovo + cargaHrNova * 60

                return inicioNovo < fimExistente && inicioExistente < fimNovo
            })

            if (conflito) {
                return res.status(409).json({
                    erro: 'Já existe uma atividade nessa sala e nesse horário'
                })
            }
            }

            
            await atividadeA.update({
                nome: nome ?? atividadeA.nome,
                sala: sala ?? atividadeA.sala,
                data: data ?? atividadeA.data,
                carga_hr: carga_hr ?? atividadeA.carga_hr,
                vagas: vagas ?? atividadeA.vagas,
                horario: horario ?? atividadeA.horario,
                inscricoes: inscricoes ?? atividadeA.inscricoes,
                ...(EventoId !== undefined && {EventoId})
            })
            return res.status(200).json(atividadeA)
        } catch (error) {
            return res.status(400).json(error.message)
        }
    }

    async atividadesMaisProcuradas(req, res) {

        try {
            const relatorio = await Inscricao.findAll({
                attributes: [
                    'AtividadeId',
                    [sequelize.fn('COUNT', sequelize.col('AtividadeId')), 'totalInscricoes']
                ],
                include: [
                    {
                        model: Atividade,
                        attributes:['id', 'nome']
                    }

                ],
                    group: ['AtividadeId'],
                    order: [[sequelize.fn('COUNT', sequelize.col('AtividadeId')), 'DESC']]
            })

            return res.status(200).json(relatorio)
        }
        catch(error){
            return res.status(500).json({
                erro: 'Erro ao gerar relatório',
                mensagem: error.message
            })
        }
    }


    async deletar(req, res) {
        try {
            const atividadeA = await Atividade.findByPk(req.params.id)
            if (!atividadeA) {
                return res.status(404).json({
                    erro: 'atividade não encontrada'
                })
            }

            await atividadeA.destroy()
            
            return res.status(200).json({
                mensagem: 'Atividade excluida com sucesso!'
            })

        } catch (error) {
                return res.status(400).json({
                erro: 'Erro ao excluir atividade',
                mensagem: error.message
            })
        }
    }
    async substituir(req, res) {
        try {
            const atividadeA = await Atividade.findByPk(req.params.id)
            if (!atividadeA) {
                return res.status(404).json({
                    erro: 'atividade não encontrada'
                })
            }

            const {nome,sala, data, carga_hr, vagas, atividade, horario, inscricoes, EventoId} = req.body

            if (nome===undefined||sala === undefined || data === undefined || carga_hr === undefined || vagas === undefined || horario === undefined || inscricoes === undefined || EventoId === undefined || EventoId === null ) {
                return res.status(400).json({
                    erro: 'Todos os campos são obrigatórios!!'
                })
            }

            if (atividade !== 'Palestra' && atividade !== 'Minicurso') {
                return res.status(400).json({
                    erro: 'Tipo de atividade inválido'
                })
            }

            const eventoExiste = await Evento.findByPk(EventoId)

            if (!eventoExiste) {
                return res.status(404).json({
                    erro: 'Evento não encontrado'
                })
            }

            const atividadesExistentes = await Atividade.findAll({
                where: {
                    sala
                }
            })

            const conflito = atividadesExistentes.some(atividadeExistente => {

             // ignora a própria atividade que está sendo atualizada
                if (atividadeExistente.id === atividadeA.id) {
                    return false
                }

                // Verifica se a data é a mesma
                if (atividadeExistente.data !== data) {
                    return false
                }

                const horarioExistente = atividadeExistente.horario.split(':')
                const horarioNovo = horario.split(':')

                const inicioExistente = Number(horarioExistente[0]) * 60 + Number(horarioExistente[1])
                const inicioNovo = Number(horarioNovo[0]) * 60 + Number(horarioNovo[1])

                const fimExistente = inicioExistente + atividadeExistente.carga_hr * 60
                const fimNovo = inicioNovo + carga_hr * 60

                return inicioNovo < fimExistente && inicioExistente < fimNovo
            })
            if (conflito) {
            return res.status(409).json({
                erro: 'Já existe uma atividade nessa sala e nesse horário'
            })
            }



            await atividadeA.update({
                nome,sala, data, carga_hr, vagas, atividade, horario, inscricoes, EventoId
            })
            return res.status(200).json(atividadeA)
        }catch (error) {
            return res.status(400).json(error.message)
        }
        }

        async taxaFrequencia(req, res){
            try{

                const inscricoes = await Inscricao.findAll({
                    include: [
                        {
                            model: Atividade
                        }
                    ]
                })

                const relatorio = {}

                inscricoes.forEach(inscricao => {
                    const id = inscricao.AtividadeId

                    if(!relatorio[id]){
                        relatorio[id] = {
                            AtividadeId: id, 
                            nome: inscricao.Atividade.nome,
                            totalInscricoes: 0,
                            totalPresentes: 0
                        }
                    }

                    relatorio[id].totalInscricoes++

                    if(inscricao.presente){
                        relatorio[id].totalPresentes++
                    }
                })

                const resultado = Object.values(relatorio).map(atividade => {
                    atividade.taxaFrequencia = (atividade.totalPresentes / atividade.totalInscricoes) * 100

                    return atividade
                })

                return res.status(200).json(resultado)

            }
            catch(error){
                return res.status(500).json({
                    erro: 'Erro ao gerar relatório',
                    mensagem: error.message
                })
            }
        }
    
    }


module.exports = new AtividadeDAO()







