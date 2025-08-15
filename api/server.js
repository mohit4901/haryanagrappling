const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB (optional - comment out if not using MongoDB)
if (process.env.MONGO_URI) {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => console.log('✅ Successfully connected to MongoDB.'))
        .catch(err => console.error('❌ Could not connect to MongoDB...', err));
}

// Define Schemas (only if using MongoDB)
const newsArticleSchema = new mongoose.Schema({
    headline: { type: String, required: true },
    imageUrl: String,
    summary: String,
    fullContent: String,
    author: String,
    date: { type: Date, default: Date.now }
});

const eventRegistrationSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    event: { type: String, required: true },
    registrationDate: { type: Date, default: Date.now }
});

// Create Models (only if using MongoDB)
const NewsArticle = mongoose.model('NewsArticle', newsArticleSchema);
const EventRegistration = mongoose.model('EventRegistration', eventRegistrationSchema);

// Serve static files from public directory (go up one level from api folder)
const publicPath = path.join(__dirname, '..', 'public');
console.log('📁 Serving static files from:', publicPath);
app.use(express.static(publicPath));

// Serve CSS files with correct MIME type
app.use('/css', express.static(path.join(publicPath, 'css'), {
    setHeaders: (res, path) => {
        if (path.endsWith('.css')) {
            res.setHeader('Content-Type', 'text/css');
        }
    }
}));

// Serve JS files with correct MIME type
app.use('/js', express.static(path.join(publicPath, 'js'), {
    setHeaders: (res, path) => {
        if (path.endsWith('.js')) {
            res.setHeader('Content-Type', 'application/javascript');
        }
    }
}));

// Simple API Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

app.get('/api/news', async (req, res) => {
    try {
        if (mongoose.connection.readyState === 1) {
            const articles = await NewsArticle.find().sort({ date: -1 });
            res.json(articles);
        } else {
            // Return mock data if no database connection
            res.json([
                {
                    headline: "Sample News Article",
                    summary: "This is a sample news article",
                    author: "Admin",
                    date: new Date()
                }
            ]);
        }
    } catch (err) {
        console.error('Error fetching news:', err);
        res.status(500).json({ message: 'Error retrieving news articles', error: err.message });
    }
});

app.post('/api/add-news', async (req, res) => {
    try {
        const { headline, imageUrl, summary, fullContent, author } = req.body;
        
        if (!headline || !fullContent) {
            return res.status(400).json({ message: 'Headline and content are required' });
        }

        if (mongoose.connection.readyState === 1) {
            const newArticle = new NewsArticle({ 
                headline, 
                imageUrl, 
                summary: summary || fullContent.substring(0, 200) + '...', 
                fullContent,
                author: author || 'Admin'
            });
            
            await newArticle.save();
            res.status(201).json({ message: 'News article added successfully', article: newArticle });
        } else {
            res.status(503).json({ message: 'Database not available' });
        }
    } catch (err) {
        console.error('Error adding news:', err);
        res.status(500).json({ message: 'Error adding news article', error: err.message });
    }
});

app.post('/api/register-event', async (req, res) => {
    try {
        const { name, email, event } = req.body;
        
        if (!name || !email || !event) {
            return res.status(400).json({ message: 'Name, email, and event are required' });
        }
        
        if (mongoose.connection.readyState === 1) {
            const newRegistration = new EventRegistration({ name, email, event });
            await newRegistration.save();
            res.status(201).json({ message: 'Event registered successfully', registration: newRegistration });
        } else {
            res.status(503).json({ message: 'Database not available' });
        }
    } catch (err) {
        console.error('Error registering event:', err);
        res.status(500).json({ message: 'Error registering for event', error: err.message });
    }
});

// Root route to serve index.html
app.get('/', (req, res) => {
    const indexPath = path.join(publicPath, 'index.html');
    console.log('📄 Attempting to serve index.html from:', indexPath);
    res.sendFile(indexPath, (err) => {
        if (err) {
            console.error('❌ Error serving index.html:', err);
            res.status(500).send('Error loading the page');
        }
    });
});

// Handle 404 for API routes
app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Global error:', err);
    res.status(500).json({ message: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Static files served from: ${publicPath}`);
    console.log(`📊 API endpoints available at: http://localhost:${PORT}/api/`);
});