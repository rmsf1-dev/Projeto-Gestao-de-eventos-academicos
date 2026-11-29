const {DataTypes} = require('sequelize')
const sequelize = require('../../config/database')

const Evento = sequelize.define('Evento',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nome: {
            type: DataTypes.STRING,
            allowNull: false
        },
        descricao:{
            type: DataTypes.TEXT,
            allowNull: false
        },
        dataInicio:{
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        dataFim: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        local: {
            type: DataTypes.STRING,
            allowNull: false
        }
    }
)

module.exports = Evento
