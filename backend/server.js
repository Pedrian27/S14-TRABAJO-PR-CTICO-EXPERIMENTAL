require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');
const passport = require('passport');

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI;
connectDB(MONGO_URI);

app.use(passport.initialize());
// rutas
app.use('/api/users', require('./routes/users'));
app.use('/api/auth', require('./routes/auth')); // la definimos en sesión 2
app.use('/api/oauth', require('./routes/oauth')); // sesión 3

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server en puerto ${PORT}`));


