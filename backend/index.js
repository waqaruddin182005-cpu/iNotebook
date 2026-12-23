const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('./config');

const connectToMongo = require('./db');
connectToMongo().catch((error) => {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
});
const express = require('express');
const app = express()
const port = process.env.PORT || 5000
var cors = require('cors')



app.use(express.json())
app.use(cors())
// Available Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/notes', require('./routes/notes'))

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`iNoteBook backendlistening on port http://localhost:${port}`)
})