const Palestrante = require("../modelo/palestrante");

class PalestranteController {
    async criar(req, res) {
        try {

            const {nome, email, telefone, instituicao, areaAtuacao, miniCurriculo,ativo,usuarioID } = req.body

            if(!nome|| !email|| !telefone|| !instituicao|| !areaAtuacao|| !miniCurriculo||!ativo||!usuarioID){
                return res.status(400).json({
                    erro:'Todos os campos são obrigatórios!!'
                })
            }


            const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

            if(!emailValido.test(email)) {
                return res.status(400).json({
                    erro: 'Formato de e-mail inválido'
                })
            }
            // await: espearr o banco concluir a operação
            const palestrante = await palestrante.create({
                nome,
                email,
                telefone,
                instituicao,
                areaAtuacao,
                miniCurriculo,
                ativo,
                usuarioID
            })

            return res.status(201).json(palestrante);
        }
        catch(error){
            if(error.name === 'SequelizeUniqueConstraintError'){ // identifica quando tenta colocar um valor que deveria ser único, mas já existe
                return res.status(409).json({ //409:conflito de dados já existentes
                    erro: 'email já cadastrado'
                })
            }
            return res.status(500).json({ //500: erros inesperados do servidor
                erro: 'Erro ao cadastrar um palestrante', 
                detalhes: error.message
            })
        }
    }

    async listar(req, res) {
        try{
            const palestrantes = await palestrante.findAll()

            return res.status(200).json(palestrantes)
        }
        catch(error){
            return res.status(500).json({
                erro: 'Erro ao listar palestrantes',
                detalhes: error.message
            })
        }
    }

    async atualizar(req, res){
        try{
            const palestrante = await palestrante.findByPk(req.params.id)

            if(!palestrante){
                return res.status(404).json({
                erro: 'palestrante não cadastrado'
                });
            }

            const {nome, email, telefone, instituicao, areaAtuacao, miniCurriculo,ativo,usuarioID} = req.body


            if(email) {
                const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/


                if(!emailValido.test(email)){
                    return res.status(400).json({
                        erro: 'Formato de email inválido'
                    })
                }
            }
            await palestrante.update({
                nome,
                email,
                telefone,
                instituicao,
                areaAtuacao,
                miniCurriculo,
                ativo,
                usuarioID
            })

            return res.status(200).json(palestrante)
        }
        catch(error){

            if(error.name === 'SequelizeUniqueConstraintError'){ //se alguém tentar cadastrar um cpf ou emial que pertence a outro palestrante

                return res.status(409).json({
                erro: 'email já cadastrado',
                
            })
        }
        return res.status(500).json({
        erro: 'Erro ao atualizar',
        detalhes: error.message
        })
    }
           
    }

    async deletar(req, res){
        try{
            const palestrante = await palestrante.findByPk(req.params.id)

            if(!palestrante){
                return res.status(404).json({
                    erro: 'palestrante não encontrado'
                })
            }

            await palestrante.destroy()

            return res.status(200).json({
                mensagem: 'palestrante excluido com sucesso!'
            })
        }
        catch(error){
            res.status(500).json({
                erro: 'Erro ao excluir palestrante',
                detalhes: error.message
            })
        }
    }

    async substituir(req, res) {
        try{
            const palestrante = await palestrante.findByPk(req.params.id)

            if(!palestrante) {
                return res.status(404).json({
                    erro: 'palestrante não encontrado'
                })
            }

            const {nome, email, telefone, instituicao, areaAtuacao, miniCurriculo,ativo,usuarioID} = req.body

            if(!nome|| !email|| !telefone|| !instituicao|| !areaAtuacao|| !miniCurriculo||!ativo||!usuarioID){
                return res.status(400).json({
                    erro: 'Todos os campos são obrigatórios para o put'
                })
            }

            const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

            if (!emailValido.test(email)) {
                return res.status(400).json({
                    erro: 'Formato de email inválido'
                })
            }

            await palestrante.update({
                nome,
                email,
                telefone,
                instituicao,
                areaAtuacao,
                miniCurriculo,
                ativo,
                usuarioID
                
            })

            return res.status(200).json(palestrante)
        }
        catch(error){


            if(error.name === 'SequelizeUniqueConstraintError'){ //se alguém tentar cadastrar um cpf ou emial que pertence a outro palestrante

                return res.status(409).json({
                erro: 'email já cadastrado',
                
            })

        }
        return res.status(500).json({
                erro: 'Erro ao substituir palestrante',
                detalhes: error.message
            })
    }

}
}


module.exports = new PalestranteController();
