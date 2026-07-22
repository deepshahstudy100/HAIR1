import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './env';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth.routes';
import { doctorsRouter } from './routes/doctors.routes';
import { productsRouter } from './routes/products.routes';
import { blogRouter } from './routes/blog.routes';
import { testimonialsRouter } from './routes/testimonials.routes';
import { faqsRouter } from './routes/faqs.routes';
import { ordersRouter } from './routes/orders.routes';
import { bookingsRouter } from './routes/bookings.routes';
import { hairAnalysisRouter } from './routes/hairAnalysis.routes';
import { adminRouter } from './routes/admin';

const app = express();

// Render (and most PaaS hosts) sit behind a reverse proxy that terminates TLS,
// so Express needs this to know the original request was HTTPS (required for
// the `secure` cookie flag to actually get set in production).
app.set('trust proxy', 1);

app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/products', productsRouter);
app.use('/api/blog', blogRouter);
app.use('/api/testimonials', testimonialsRouter);
app.use('/api/faqs', faqsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/hair-analysis', hairAnalysisRouter);
app.use('/api/admin', adminRouter);

app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Ludhiana Hair Studio API listening on http://localhost:${env.port}`);
});
