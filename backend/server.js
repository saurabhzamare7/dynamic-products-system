const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const app = express();
connectDB();

app.disable('etag');
app.use(express.json({ extended: false }));
app.use(cors());


app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);

app.listen(process.env.PORT, () => console.log(`Server started on port ${process.env.PORT}`));


