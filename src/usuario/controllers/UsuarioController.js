const Usuario = require('../modelo/Usuario')

class UsuarioController {
    async criar(req, res) {
        try {

            const {nome, email, senha } = req.body

            if(!nome || !email || !senha){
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
            const usuario = await Usuario.create({
                nome,
                email,
                senha
            })

            return res.status(201).json(usuario);
        }
        catch(error){
            if(error.name === 'SequelizeUniqueConstraintError'){ // identifica quando tenta colocar um valor que deveria ser único, mas já existe
                return res.status(409).json({ //409:conflito de dados já existentes
                    erro: 'email já cadastrado'
                })
            }
            return res.status(500).json({ //500: erros inesperados do servidor
                erro: 'Erro ao cadastrar um usuario', 
                detalhes: error.message
            })
        }
    }

    async listar(req, res) {
        try{
            const usuarios = await usuario.findAll()

            return res.status(200).json(usuarios)
        }
        catch(error){
            return res.status(500).json({
                erro: 'Erro ao listar usuarios',
                detalhes: error.message
            })
        }
    }

    async atualizar(req, res){
        try{
            const usuario = await usuario.findByPk(req.params.id)

            if(!usuario){
                return res.status(404).json({
                erro: 'usuario não cadastrado'
                });
            }

            const {nome, email, senha} = req.body


            if(email) {
                const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/


                if(!emailValido.test(email)){
                    return res.status(400).json({
                        erro: 'Formato de email inválido'
                    })
                }
            }
            await usuario.update({
                nome,
                email, 
                senha
            })

            return res.status(200).json(usuario)
        }
        catch(error){

            if(error.name === 'SequelizeUniqueConstraintError'){ //se alguém tentar cadastrar um emial que pertence a outro usuario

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
            const usuario = await usuario.findByPk(req.params.id)

            if(!usuario){
                return res.status(404).json({
                    erro: 'usuario não encontrado'
                })
            }

            await usuario.destroy()

            return res.status(200).json({
                mensagem: 'usuario excluido com sucesso!'
            })
        }
        catch(error){
            res.status(500).json({
                erro: 'Erro ao excluir usuario',
                detalhes: error.message
            })
        }
    }

    async substituir(req, res) {
        try{
            const usuario = await usuario.findByPk(req.params.id)

            if(!usuario) {
                return res.status(404).json({
                    erro: 'usuario não encontrado'
                })
            }

            const {nome, email,senha} = req.body

            if(!nome || !email || !senha){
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

            await usuario.update({
                nome,
                email,
                senha
            })

            return res.status(200).json(usuario)
        }
        catch(error){


            if(error.name === 'SequelizeUniqueConstraintError'){ //se alguém tentar cadastrar um cpf ou emial que pertence a outro usuario

                return res.status(409).json({
                erro: 'email já cadastrado',
                
            })

        }
        return res.status(500).json({
                erro: 'Erro ao substituir usuario',
                detalhes: error.message
            })
    }

}
}

module.exports = new UsuarioController()
