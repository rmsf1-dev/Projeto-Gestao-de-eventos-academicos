const Evento = require('../modelo/Evento')

class EventoDAO {
    async criar(req, res) {
        try {

            const {nome, descricao, dataInicio, dataFim, local } = req.body

            if(!nome || !descricao || !dataFim || !dataInicio || !local ){
                return res.status(400).json({
                    erro:'Todos os campos são obrigatórios!!'
                })
            }

            if (dataFim < dataInicio) {
                return res.status(400).json({
                    erro: 'A data de encerramento não pode ser anterior à data de início.'
                })
            }


            // await: espearr o banco concluir a operação
            const evento = await Evento.create({
                nome,
                descricao,
                dataInicio,
                dataFim,
                local
            })

            return res.status(201).json(evento);
        }
        catch(error){
            return res.status(500).json({ //500: erros inesperados do servidor
                erro: 'Erro ao cadastrar um evento', 
                detalhes: error.message
            })
        }
    }

    async listar(req, res) {
        try{
            const eventos = await Evento.findAll()

            return res.status(200).json(eventos)
        }
        catch(error){
            return res.status(500).json({
                erro: 'Erro ao listar eventos',
                detalhes: error.message
            })
        }
    }

    async atualizar(req, res){
        try{
            const evento = await Evento.findByPk(req.params.id)


            if(!evento){
                return res.status(404).json({
                erro: 'Evento não cadastrado'
                });
            }


            const {nome, descricao, dataInicio, dataFim, local} = req.body

            const novaDataInicio = dataInicio ?? evento.dataInicio
            const novaDataFim = dataFim ?? evento.dataFim

            if (novaDataFim < novaDataInicio) {
                return res.status(400).json({
                    erro: 'A data de encerramento não pode ser anterior à data de início.'
                })
            }   


            
            await evento.update({
                nome,
               descricao,
                dataInicio,
                dataFim,
                local
            })

            return res.status(200).json(evento)
        }
        catch(error){

            return res.status(500).json({
            erro: 'Erro ao atualizar evento',
            detalhes: error.message
            })
    }
           
    }

    async deletar(req, res){
        try{
            const evento = await Evento.findByPk(req.params.id)

            if(!evento){
                return res.status(404).json({
                    erro: 'Evento não encontrado'
                })
            }

            await evento.destroy()

            return res.status(200).json({
                mensagem: 'Evento excluido com sucesso!'
            })
        }
        catch(error){
            if (error.name === 'SequelizeForeignKeyConstraintError') {
                return res.status(409).json({
                erro: 'Não é possível excluir um evento que possui atividades vinculadas.'
            })
            }

            res.status(500).json({
                erro: 'Erro ao excluir evento',
                detalhes: error.message
            })
        }
    }

    async substituir(req, res) {
        try{
            const evento = await Evento.findByPk(req.params.id)

            if(!evento) {
                return res.status(404).json({
                    erro: 'Evento não encontrado'
                })
            }

            const {nome, descricao, dataInicio, dataFim, local} = req.body

            if(!nome || !descricao || !dataInicio || !dataFim || !local ){
                return res.status(400).json({
                    erro: 'Todos os campos são obrigatórios para o put'
                })
            }

            if (dataFim < dataInicio) {
                return res.status(400).json({
                    erro: 'A data de encerramento não pode ser anterior à data de início.'
                })
            }


            await evento.update({
                nome,
                descricao,
                dataInicio,
                dataFim,
                local
            })

            return res.status(200).json(evento)
        }
        catch(error){
        
        return res.status(500).json({
                erro: 'Erro ao substituir evento',
                detalhes: error.message
            })
    }

}
}

module.exports = new EventoDAO()