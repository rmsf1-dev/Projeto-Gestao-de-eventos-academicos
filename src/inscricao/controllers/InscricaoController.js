const {Atividade, Participante, Inscricao} = require('../../associacoes')

class InscricaoController {

    async criar(req, res) {
    try {

        const { participanteId, atividadeId } = req.body

        if (!participanteId || !atividadeId) {
            return res.status(400).json({
                erro: "Informe o participante e a atividade"
            })
        }

        const participante = await Participante.findByPk(participanteId)

        if (!participante) {
            return res.status(404).json({
                erro: 'Participante não encontrado'
            })
        }

        const atividade = await Atividade.findByPk(atividadeId)

        if (!atividade) {
            return res.status(404).json({
                erro: 'Atividade não encontrada'
            })
        }

        const inscricaoExistente = await Inscricao.findOne({
            where: {
                ParticipanteId: participanteId,
                AtividadeId: atividadeId
            }
        })

        if (inscricaoExistente) {
            return res.status(409).json({
                erro: 'Participante já inscrito nessa atividade'
            })
        }

        const inscricoesParticipante = await Inscricao.findAll({
            where: {
                ParticipanteId: participanteId
            },
            include: [{
                model: Atividade
            }]
        })

        
        const conflito = inscricoesParticipante.some(inscricao => {

            const atividadeExistente = inscricao.Atividade

            if (atividadeExistente.data !== atividade.data) {
                return false
            }

            const horarioExistente = atividadeExistente.horario.split(':')
            const horarioNovo = atividade.horario.split(':')

            const inicioExistente =
                Number(horarioExistente[0]) * 60 +
                Number(horarioExistente[1])

            const inicioNovo =
                Number(horarioNovo[0]) * 60 +
                Number(horarioNovo[1])

            const fimExistente =
                inicioExistente + atividadeExistente.carga_hr * 60

            const fimNovo =
                inicioNovo + atividade.carga_hr * 60

            return inicioNovo < fimExistente &&
                   inicioExistente < fimNovo
        })

        if (conflito) {
            return res.status(409).json({
                erro: 'Participante já tem uma atividade nesse horário'
            })
        }

        
        const novaInscricao = await Inscricao.sequelize.transaction(
            async (transaction) => {

                
                const atividadeBloqueada = await Atividade.findByPk(
                    atividadeId,
                    {
                        transaction,
                        lock: transaction.LOCK.UPDATE
                    }
                )

                
                const qtdInscricoes = await Inscricao.count({
                    where: {
                        AtividadeId: atividadeId
                    },
                    transaction
                })

                
                if (qtdInscricoes >= atividadeBloqueada.vagas) {
                    const erro = new Error(
                        'Não há mais vagas disponíveis nessa atividade'
                    )

                    erro.status = 409
                    throw erro
                }

                
                const inscricao = await Inscricao.create({
                    ParticipanteId: participanteId,
                    AtividadeId: atividadeId
                }, {
                    transaction
                })

                
                await atividadeBloqueada.increment('inscricoes', {
                    by: 1,
                    transaction
                })

                return inscricao
            }
        )

        return res.status(201).json({
            mensagem: 'Inscrição realizada com sucesso',
            inscricao: novaInscricao
        })

    }
    catch (error) {
        return res.status(error.status || 500).json({
            erro: error.status
                ? error.message
                : 'Erro ao realizar inscrição',
            mensagem: error.message
        })
    }
}


    async listar(req, res) {
        try{

            const inscricoes = await Inscricao.findAll({
                include: [
                    {
                        model: Atividade
                    },
                    {
                        model: Participante
                    }
                ]
            })

            return res.status(200).json(inscricoes)
        }
        catch(error){
            return res.status(500).json({
                erro: 'Erro ao listar inscrições',
                mensagem: error.message
            })
        }
    }

    async deletar(req, res){
        try{
            const {participanteId, atividadeId} = req.params

            const inscricao = await Inscricao.findOne({
                where: {
                    ParticipanteId: participanteId,
                    AtividadeId: atividadeId
                }
            })

            if(!inscricao){
                return res.status(404).json({
                    erro: 'Inscrição não encontrada'
                })
            }

await inscricao.destroy()

await Atividade.increment('inscricoes', {
    by: -1,
    where: {
        id: atividadeId
    }
})

return res.status(200).json({
    mensagem: 'Inscrição cancelada com sucesso!'
})

        }
        catch(error){
            return res.status(500).json({
            erro: 'Erro ao cancelar inscrição',
            mensagem: error.message
            })
        }
    }

    async registrarPresenca(req, res) {
        try{
            const {participanteId, atividadeId} = req.params

            const inscricao = await Inscricao.findOne({
                where: {
                    ParticipanteId: participanteId,
                    AtividadeId: atividadeId
                }
            })


            if(!inscricao) {
                return res.status(404).json({
                    erro: 'Inscrição não encontrada'
                })
            }

            await inscricao.update({
                presente: true
            })

            res.status(200).json({
                mensagem: 'Presença registrada com sucesso',
                inscricao
            })

        }
        catch(error){
            return res.status(500).json({
                erro: 'Erro ao registrar presença',
                mensagem: error.message
            })
        }
    }

   async gerarDeclaracao(req, res) {
    try{
        const{participanteId} = req.params

        const participante = await Participante.findByPk(participanteId)

        if(!participante){
            return res.status(404).json({
                erro: 'Participante não encontrado'
            })
        }

        const inscricoes = await Inscricao.findAll({
            where: {
                ParticipanteId: participanteId,
                presente: true
            },
            include: [
                {model: Atividade}
            ]
        })

        //soma as horas totais das atividades que participou
        const cargaHorariaTotal = inscricoes.reduce((total, inscricao) => {
            return total + inscricao.Atividade.carga_hr
        }, 0)

        return res.status(200).json({
            declaracao: {
                participante: participante.nome,
                atividades: inscricoes.map(inscricao => ({
                    nome: inscricao.Atividade.nome,
                    data: inscricao.Atividade.data,
                    cargaHoraria: inscricao.Atividade.carga_hr
                })),
                cargaHorariaTotal
            }
        })

    }
    catch(error){
        return res.status(500).json({
            erro: 'Erro ao gerar declaração',
            mensagem: error.message
    })
    }

   }  

}

module.exports = new InscricaoController()