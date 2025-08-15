import express, { Application, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import connectDB from './src/config/database';
import multer from 'multer'; // Import multer

dotenv.config({ path: './.env' });

connectDB();

const app: Application = express();

app.use(cors());
app.use(helmet());
app.use(express.json()); 
app.use(morgan('dev')); 

// Multer setup for file uploads
const upload = multer({ storage: multer.memoryStorage() });

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/users', require('./src/routes/users'));
app.use('/api/vehicles', require('./src/routes/vehicles'));
app.use('/api/drivers', require('./src/routes/drivers'));
app.use('/api/trips', require('./src/routes/trips'));
app.use('/api/fuel', require('./src/routes/fuel'));
app.use('/api/maintenance', require('./src/routes/maintenance'));
app.use('/api/alerts', require('./src/routes/alerts'));
app.use('/api/dashboard', require('./src/routes/dashboard'));
// Apply multer middleware only to the import vehicles route
app.use('/api/import/vehicles', upload.single('file'), require('./src/routes/import'));

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));

  app.get('*', (req: Request, res: Response) => {
    res.sendFile(path.resolve(__dirname, '../frontend', 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));