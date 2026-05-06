const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const config = require('./index');
const { pool } = require('./database');

passport.use(new GoogleStrategy(
  {
    clientID: config.google.clientId || 'placeholder',
    clientSecret: config.google.clientSecret || 'placeholder',
    callbackURL: config.google.callbackUrl,
    scope: ['profile', 'email'],
  },
  async (_accessToken, _refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value;
      if (!email) return done(new Error('No email from Google'), null);

      const { rows } = await pool.query(
        `SELECT * FROM users WHERE google_id = $1 OR email = $2 LIMIT 1`,
        [profile.id, email]
      );

      let user = rows[0];

      if (user) {
        if (!user.google_id) {
          await pool.query(
            `UPDATE users SET google_id = $1, avatar_url = COALESCE(avatar_url, $2) WHERE id = $3`,
            [profile.id, profile.photos?.[0]?.value, user.id]
          );
        }
        return done(null, user);
      }

      const { rows: newRows } = await pool.query(
        `INSERT INTO users (email, name, google_id, avatar_url, is_verified, role)
         VALUES ($1, $2, $3, $4, true, 'customer')
         RETURNING *`,
        [
          email,
          profile.displayName || email.split('@')[0],
          profile.id,
          profile.photos?.[0]?.value || null,
        ]
      );

      return done(null, newRows[0]);
    } catch (err) {
      return done(err, null);
    }
  }
));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    done(null, rows[0] || null);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
