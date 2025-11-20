import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import { scoreInsultRouter } from './routes/scoreInsult';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Critical Mockery API is running' });
});

// Routes
app.use('/api', scoreInsultRouter);

// Start server
app.listen(PORT, () => {
  console.log(`🎲 Critical Mockery API listening on port ${PORT}`);
  console.log(`🎭 Ready to judge some vicious mockery!`);
});
