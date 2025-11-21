import { Sequelize, DataTypes } from "sequelize";
import bcrypt from "bcrypt";
/**
 * Initialise la connexion à la base de données et définit les modèles User et Task.
 * @return {Promise<Sequelize>} L'instance Sequelize connectée à la base de données.
 */
export async function loadSequelize() {
    try {

        const login = {
            database: "app-database",
            username: "root",
            password: "root"
        };
        // ----  0. Connexion au serveur mysql ---- 
        // Connexion à la BDD
        const sequelize = new Sequelize(login.database, login.username, login.password, {
            host: '127.0.0.1',
            dialect: 'mysql'
        });


        // ----  1. Création de tables via les models ---- 
        // Création des models (tables) -------------//
        const User = sequelize.define("User", {
            username: DataTypes.STRING,
            email: DataTypes.STRING,
            password: DataTypes.STRING
        });
        const Task = sequelize.define("Task", {
            title: DataTypes.TEXT,
            content: DataTypes.TEXT
        });

        User.hasMany(Task);
        Task.belongsTo(User);



        // CRÉER LES TABLES AVANT LA FONCTION sync !
        // -----------------------------------------//
        await sequelize.sync({ force: true });
        console.log("Connexion à la BDD effectuée")

        // Init fixtures data
        const userTest = await User.create({
            username : "Billy",
            email : "billy@mail.com",
            password : "billy123"
        });
        


        await userTest.createTask({title:"Faire les courses",content : "ananas, savon, éponge"});
        await userTest.createTask({title:"Réviser JS",content : "promesses, async/await, callbacks"});
        await userTest.createTask({title:"Préparer le repas",content : "pâtes carbo et des pommes"});

        return sequelize;

    } catch (error) {
        console.log(error);
        throw new Error("Impossible de se connecter à la base de données");
    }
}
