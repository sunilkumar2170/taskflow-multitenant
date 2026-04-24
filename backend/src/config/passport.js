const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { User, Organization } = require('../models');
const { v4: uuidv4 } = require('uuid');

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;
        const name = profile.displayName || email.split('@')[0];
        const avatar = profile.photos?.[0]?.value || null;

        let user = await User.findOne({ where: { email } });

        if (!user) {
          const uniqueSuffix = Date.now() + '-' + Math.random().toString(36).slice(2, 7);
          const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').slice(0, 50) + '-' + uniqueSuffix;
          const orgName = name + "'s Workspace " + uniqueSuffix;

          const org = await Organization.create({ name: orgName, slug });

          user = await User.create({
            name,
            email,
            password: uuidv4(),
            role: 'admin',
            organization_id: org.id,
            avatar,
          });
        }

        return done(null, user);
      } catch (err) {
        console.error('Google OAuth error:', err.message);
        return done(err, null);
      }
    }
  )
);

module.exports = passport;