import {loadSequelize} from './database.mjs';
import express from 'express';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import bcrypt from "bcrypt";
const JWT_SECRET = "Votre_clé";


const app = express();


// Fonction principale pour initialiser la base de données et démarrer le serveur
async function main () {
  const sequelize = await loadSequelize ();
  const User = sequelize.models.User;
  console.log (User);
  const Task = sequelize.models.Task;

  const app = express ();
  app.use (express.json ()); // Activer le parsing du JSON body pour qu'il fournisse req.body
  app.use (cookieParser ()); // Activer cookie-parser pour qu'il fournissent les cookies dans req.cookies

  // Routes publiques

  app.post('/register', async (request, resquest) => {
    const { email, password, verifiedPassword } = request.body;

    if (!email || !password || !verifiedPassword) {
        return response.status(400).json({ message: 'Email, password and verifiedPassword are required' });
    }

    if (password !== verifiedPassword) {
        return response.status(400).json({ message: 'Passwords do not match' });
    }

    try {
        const newUser = await User.create({ email, password });
        response.status(201).json({ message: 'User registered successfully', userId: newUser.id });
    } catch (error) {
        response.status(500).json({ message: 'Error registering user', error: error.message });
    }
});

const JWT_SECRET = 'votre_cle_secrete_pour_jwt'; // Utilisez une clé secrète sécurisée dans une application réelle
app.post('/login', async (request, response) => {
    const { email, password } = request.body;
    if (!email || !password) {
        return response.status(400).json({ message: 'Email and password are required' });
    }
    try {
        const user = await User.findOne({ where: { email, password } });
        if (!user) {
            return response.status(401).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });
        response.cookie('token', token, { httpOnly: true });
        response.json({ message: 'Login successful' });
    } catch (error) {
        response.status(500).json({ message: 'Error logging in', error: error.message });
    }
});

app.use(isLoggedInJWT(User)); 

// Routes privées
app.get("/tasks", (req, res) => {
  try {
      const tasks = Task.findAll();
      res.json(tasks);
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Error server cannot get tasks"});
  }
});
app.get("/task/:id", (req, res) => {

});
app.post("/ta ", async (request, response) => {
    console.log(request.body);
    const newTaskData = request.body;
    try {
        // +
        const newTask = await Task.create({
            title: newTaskData.title,
            content: newTaskData.content,
            UserId: request.id
        });
        response.json(newTask);
    } catch (error) {
        response.status(500).json({ error: "Erreur lors de la création de la tâche" });
    }
});

 

  app.get ('/user/:id', async (request, response) => {
    console.log (request.params);
    const userId = request.params.id;
    const user = await User.findByPk (userId);
    response.json (user);
  });

  

  app.get ('/user/:id/tasks', async (request, response) => {
    const userId = request.params.id;
    const user = await User.findByPk (userId);
    // const tasks = await user.getTasks();
    const tasks = await Task.findAll ({
      where: {
        UserId: 1,
      },
    });

    response.json (tasks);
  });

  app.listen (8000, () => {
    console.log ('Serveur prêt : rendez-vous sur http://localhost:8000');
  });


  app.get ('/tasks', async (request, response) => {
    try {
      // 1. Récupérer toutes les tâches de la table Task
      const tasks = await Task.findAll ();
      // 2. Envoyer les tâches au format JSON au client
      response.json (tasks);
    } catch (error) {
      console.log (error);
      response.status (500).json ('Erreur serveur');
    }
  });

  app.post("/task", async (request, response) => {
    const newTaskData = request.body;
    try {
        const newTask = await Task.create({
            title: newTaskData.title,
            content: newTaskData.content,
            UserId: request.user.id // L'utilisateur identifié via JWT
        });
        response.json(newTask);
    } catch (error) {
        response.status(500).json({ error: "Erreur lors de la création de la tâche" });
    }
});




  function isLoggedInJWT(UserModel) {
    return async (req, res, next) => {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized: No token provided' });
        }
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            req.userId = decoded.userId;
            // // req.user = await UserModel.findByPk(req.userId); // Récupérer l'utilisateur connecté
            // if (!req.user) {
            //     return res.status(401).json({ message: 'Unauthorized' });
            // }
            next();
        } catch (error) {
            return res.status(401).json({ message: 'Unauthorized: Invalid token' });
        }
    }
}


}

main ();
