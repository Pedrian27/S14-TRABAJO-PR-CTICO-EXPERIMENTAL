const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// CREATE usuario (registro manual)
router.post('/', async (req, res) => {
  try {
    const { nombre, apellido, cedula, telefono, ciudad, direccion, email, password } = req.body;
    // validaciones básicas
    if (!nombre || !apellido || !cedula || !telefono || !email || !password)
      return res.status(400).json({ msg: 'Faltan campos' });

    // verifica cedula/telefono solo dígitos y max 10
    if (!/^\d{1,10}$/.test(cedula) || !/^\d{1,10}$/.test(telefono))
      return res.status(400).json({ msg: 'Cédula/telefono inválido' });

    let user = await User.findOne({ $or: [{ email }, { cedula }] });
    if (user) return res.status(400).json({ msg: 'Usuario ya existe' });

    // hash password
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    user = new User({ nombre, apellido, cedula, telefono, ciudad, direccion, email, password: hashed });
    await user.save();
    res.status(201).json({ msg: 'Usuario creado', user: { id: user._id, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// READ all (protected)
router.get('/', auth, async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// READ one (protected)
router.get('/:id', auth, async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return res.status(404).json({ msg: 'No encontrado' });
  res.json(user);
});

// UPDATE (protected)
router.put('/:id', auth, async (req, res) => {
  const updates = { ...req.body };
  delete updates.password; // no actualizar aquí, si quieres, crea endpoint separado
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
  if (!user) return res.status(404).json({ msg: 'No encontrado' });
  res.json(user);
});

// DELETE (protected)
router.delete('/:id', auth, async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ msg: 'No encontrado' });
  res.json({ msg: 'Usuario eliminado' });
});

module.exports = router;
