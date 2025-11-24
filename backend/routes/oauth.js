const express = require('express');
const router = express.Router();
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');
const jwt = require('jsonwebtoken');

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/oauth/google/callback`
}, async (accessToken, refreshToken, profile, done) => {
  // profile contains google info
  try {
    let user = await User.findOne({ googleId: profile.id });
    if (!user) {
      // create new user
      user = new User({
        nombre: profile.name?.givenName || 'SinNombre',
        apellido: profile.name?.familyName || 'SinApellido',
        email: profile.emails?.[0]?.value || `${profile.id}@google.com`,
        password: 'google', // nunca usar; solo para compatibilidad
        googleId: profile.id
      });
      await user.save();
    }
    return done(null, user);
  } catch (err) {
    return done(err, null);
  }
}));

// Inicia OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Callback
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/' }),
  (req, res) => {
    // Al estar aquí, req.user es el usuario. Genera JWT y redirige al frontend con token
    const payload = { user: { id: req.user._id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
    // redirige al frontend con token en query (o mejor: cookie segura)
    res.redirect(`${process.env.FRONTEND_URL}/oauth-success?token=${token}`);
  }
);

module.exports = router;
