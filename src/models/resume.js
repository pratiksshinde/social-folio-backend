const {DataTypes} = require('sequelize');
const sequelize = require('../config/db');

const Resume = sequelize.define('Resume', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    name: {
        type: DataTypes.STRING,
    },
    email: {
        type: DataTypes.STRING,
    },
    phone: {
        type: DataTypes.STRING,
    },
    summary: {
        type: DataTypes.TEXT,
    },
    experience: {
        type: DataTypes.JSONB,
    },
    education: {
        type: DataTypes.JSONB,
    },
    skills: {
        type: DataTypes.ARRAY(DataTypes.STRING),
    },
    projects: {
        type: DataTypes.JSONB,
    },
}, {
    tableName: 'resumes',
    timestamps: true,
});

module.exports = Resume;