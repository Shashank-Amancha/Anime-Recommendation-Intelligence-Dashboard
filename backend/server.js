const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

// ─── MongoDB Connection ───────────────────────────────────────────
mongoose.connect('mongodb://localhost:27017/animedash', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

const JWT_SECRET = 'anime_secret_key_2024';

// ─── Schemas ──────────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt:{ type: Date, default: Date.now }
});

const animeSchema = new mongoose.Schema({
  title:    String,
  genre:    [String],
  studio:   String,
  rating:   Number,
  votes:    Number,
  year:     Number,
  type:     String,
  episodes: Number,
});

const recommendationSchema = new mongoose.Schema({
  inputAnime:  String,
  metric:      String,
  recommended: [{ title: String, similarityScore: Number }],
  createdAt:   { type: Date, default: Date.now }
});

const User           = mongoose.model('User', userSchema);
const Anime          = mongoose.model('Anime', animeSchema);
const Recommendation = mongoose.model('Recommendation', recommendationSchema);

// ─── Auth Middleware ──────────────────────────────────────────────
function auth(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

// ─── Auth Routes ──────────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'User already exists' });
    const hashed = await bcrypt.hash(password, 10);
    await new User({ username, email, password: hashed }).save();
    res.status(201).json({ message: 'Registered successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, username: user.username });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ─── Anime Routes ─────────────────────────────────────────────────
app.get('/api/anime', auth, async (req, res) => {
  try { res.json(await Anime.find().limit(50)); }
  catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/anime/stats', auth, async (req, res) => {
  try {
    const total     = await Anime.countDocuments();
    const avgArr    = await Anime.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]);
    const topGenres = await Anime.aggregate([
      { $unwind: '$genre' },
      { $group: { _id: '$genre', count: { $sum: 1 } } },
      { $sort: { count: -1 } }, { $limit: 5 }
    ]);
    const byType = await Anime.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]);
    res.json({ total, avgRating: avgArr[0]?.avg?.toFixed(2) || 0, topGenres, byType });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ─── Recommendations Routes ───────────────────────────────────────
app.get('/api/recommendations', auth, async (req, res) => {
  try { res.json(await Recommendation.find().sort({ createdAt: -1 }).limit(20)); }
  catch (err) { res.status(500).json({ message: err.message }); }
});

// ─── Metrics Route ────────────────────────────────────────────────
app.get('/api/metrics', auth, (req, res) => {
  res.json([
    { metric: 'Correlation', naruto: 0.99116, attackOnTitan: 0.99178 },
    { metric: 'Chebyshev',   naruto: 0.16990, attackOnTitan: 0.22623 },
    { metric: 'Minkowski',   naruto: 0.20559, attackOnTitan: 0.19256 },
    { metric: 'Euclidean',   naruto: 0.19460, attackOnTitan: 0.24150 },
    { metric: 'Manhattan',   naruto: 0.04251, attackOnTitan: 0.04934 },
  ]);
});

// ─── Seed Route (run once) ────────────────────────────────────────
app.post('/api/seed', async (req, res) => {
  try {
    await Anime.deleteMany({});
    await Recommendation.deleteMany({});

    await Anime.insertMany([
      { title: 'Naruto',                          genre: ['Action','Adventure','Shounen'],    studio: 'Pierrot',       rating: 8.2, votes: 950000,  year: 2002, type: 'TV',    episodes: 220 },
      { title: 'Naruto Shippuden',                genre: ['Action','Adventure','Shounen'],    studio: 'Pierrot',       rating: 8.5, votes: 1200000, year: 2007, type: 'TV',    episodes: 500 },
      { title: 'Attack on Titan',                 genre: ['Action','Drama','Fantasy'],        studio: 'WIT Studio',    rating: 9.0, votes: 1500000, year: 2013, type: 'TV',    episodes: 75  },
      { title: 'Fullmetal Alchemist: Brotherhood',genre: ['Action','Adventure','Fantasy'],    studio: 'Bones',         rating: 9.1, votes: 1800000, year: 2009, type: 'TV',    episodes: 64  },
      { title: 'Death Note',                      genre: ['Mystery','Thriller','Shounen'],    studio: 'Madhouse',      rating: 8.6, votes: 1600000, year: 2006, type: 'TV',    episodes: 37  },
      { title: 'Sword Art Online',                genre: ['Action','Adventure','Romance'],    studio: 'A-1 Pictures',  rating: 7.2, votes: 1100000, year: 2012, type: 'TV',    episodes: 25  },
      { title: 'Bleach',                          genre: ['Action','Adventure','Shounen'],    studio: 'Pierrot',       rating: 7.8, votes: 800000,  year: 2004, type: 'TV',    episodes: 366 },
      { title: 'One Punch Man',                   genre: ['Action','Comedy','Sci-Fi'],        studio: 'Madhouse',      rating: 8.7, votes: 1400000, year: 2015, type: 'TV',    episodes: 12  },
      { title: 'Tokyo Ghoul',                     genre: ['Action','Drama','Horror'],         studio: 'Pierrot',       rating: 7.8, votes: 900000,  year: 2014, type: 'TV',    episodes: 12  },
      { title: 'My Hero Academia',                genre: ['Action','School','Shounen'],       studio: 'Bones',         rating: 8.0, votes: 1000000, year: 2016, type: 'TV',    episodes: 88  },
      { title: 'Demon Slayer',                    genre: ['Action','Historical','Shounen'],   studio: 'ufotable',      rating: 8.9, votes: 1700000, year: 2019, type: 'TV',    episodes: 26  },
      { title: 'Code Geass',                      genre: ['Action','Drama','Mecha'],          studio: 'Sunrise',       rating: 8.7, votes: 1050000, year: 2006, type: 'TV',    episodes: 25  },
      { title: 'Spirited Away',                   genre: ['Adventure','Fantasy'],             studio: 'Studio Ghibli', rating: 8.9, votes: 1300000, year: 2001, type: 'Movie', episodes: 1   },
      { title: 'Elfen Lied',                      genre: ['Action','Drama','Horror'],         studio: 'Arms',          rating: 7.5, votes: 500000,  year: 2004, type: 'TV',    episodes: 13  },
      { title: 'Dragon Ball Z',                   genre: ['Action','Adventure','Shounen'],    studio: 'Toei Animation',rating: 8.3, votes: 1100000, year: 1989, type: 'TV',    episodes: 291 },
    ]);

    await Recommendation.insertMany([
      {
        inputAnime: 'Naruto', metric: 'Correlation',
        recommended: [
          { title: 'Naruto Shippuden',                similarityScore: 0.9964 },
          { title: 'Death Note',                      similarityScore: 0.9939 },
          { title: 'Bleach',                          similarityScore: 0.9934 },
          { title: 'Attack on Titan',                 similarityScore: 0.9929 },
          { title: 'Sword Art Online',                similarityScore: 0.9913 },
          { title: 'Tokyo Ghoul',                     similarityScore: 0.9913 },
          { title: 'Fullmetal Alchemist: Brotherhood',similarityScore: 0.9909 },
          { title: 'Fullmetal Alchemist',             similarityScore: 0.9900 },
          { title: 'Code Geass',                      similarityScore: 0.9892 },
          { title: 'One Punch Man',                   similarityScore: 0.9885 },
        ]
      },
      {
        inputAnime: 'Attack on Titan', metric: 'Correlation',
        recommended: [
          { title: 'Death Note',                      similarityScore: 0.9943 },
          { title: 'Naruto',                          similarityScore: 0.9929 },
          { title: 'Fullmetal Alchemist: Brotherhood',similarityScore: 0.9922 },
          { title: 'Sword Art Online',                similarityScore: 0.9921 },
          { title: 'Fullmetal Alchemist',             similarityScore: 0.9912 },
          { title: 'Naruto Shippuden',                similarityScore: 0.9910 },
          { title: 'Bleach',                          similarityScore: 0.9902 },
          { title: 'One Punch Man',                   similarityScore: 0.9897 },
          { title: 'Code Geass',                      similarityScore: 0.9894 },
          { title: 'Elfen Lied',                      similarityScore: 0.9886 },
        ]
      }
    ]);

    res.json({ message: '✅ Database seeded successfully!' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.listen(5000, () => console.log('🚀 Server running on http://localhost:5000'));