const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  apellido: { type: String, required: true },
  cedula: { type: String, required: true, unique: true, maxlength: 10 },
  telefono: { type: String, required: true, maxlength: 10 },
  ciudad: { type: String },
  direccion: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  googleId: { type: String } // para OAuth
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
