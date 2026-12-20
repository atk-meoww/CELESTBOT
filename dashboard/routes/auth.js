'use strict';
const router   = require('express').Router();
const passport = require('passport');

router.get('/discord', passport.authenticate('discord'));

router.get('/callback',
  passport.authenticate('discord', { failureRedirect: '/login?error=1' }),
  (req, res) => res.redirect('/dashboard')
);

router.get('/logout', (req, res) => {
  req.logout(() => res.redirect('/'));
});

let _client = null;
router._setClient = (c) => { _client = c; };

router.post('/local', async (req, res) => {
  const { username, password } = req.body;
  if (username === 'nguyenkhanhlinh' && password === '18032009nguyenkhanhlinh') {
    const mockUser = {
      id: process.env.OWNER_ID || '0',
      username: 'nguyenkhanhlinh',
      discriminator: '0000',
      avatar: '0',
      guilds: []
    };
    
    if (_client) {
      try {
        const dUser = await _client.users.fetch(process.env.OWNER_ID);
        if (dUser) {
          mockUser.username = dUser.username;
          mockUser.avatar = dUser.avatar;
        }
      } catch(e) {}
    }

    req.login(mockUser, err => {
      if (err) return res.json({ success: false });
      return res.json({ success: true });
    });
  } else {
    res.json({ success: false });
  }
});

router.get('/user', (req, res) => {
  if (!req.isAuthenticated()) return res.json({ user: null });
  const { id, username, discriminator, avatar, guilds } = req.user;
  res.json({ user: { id, username, discriminator, avatar, guilds } });
});

module.exports = router;
