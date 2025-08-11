# PublicBooth - Polling & Voting App 🎯

A modern, real-time polling and voting application built with Node.js, Express, MongoDB, Socket.io, and React. Create polls, vote instantly, and see results in real-time!

## ✨ Features

### Without Authentication ✅
- **Public Polling**: Anyone can create polls and vote instantly
- **Real-time Updates**: Live results with Socket.io
- **IP/Session Tracking**: Votes stored in MongoDB with IP and session limits
- **Beautiful UI**: Modern, responsive design with Tailwind CSS

### With Authentication 🔐
- **User Registration/Login**: JWT-based authentication
- **Private Polls**: Create polls for friends only
- **Analytics Dashboard**: Detailed insights for poll creators
- **Friend System**: Add friends and share private polls
- **Profile Management**: Update profile and view voting history

### Core Features
- **Real-time Voting**: Instant updates across all connected clients
- **Multiple Poll Types**: Public, private, authenticated, and anonymous polls
- **Advanced Settings**: Expiration dates, multiple votes, result visibility
- **Search & Filter**: Find polls by category, tags, or search terms
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Analytics**: Detailed voting statistics and charts

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd PublicBooth
   ```

2. **Install server dependencies**
   ```bash
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/public-booth
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   CLIENT_URL=http://localhost:3000
   ```

5. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env
   ```

6. **Run the application**
   ```bash
   # Development mode (runs both server and client)
   npm run dev
   
   # Or run separately:
   # Terminal 1 - Server
   npm start
   
   # Terminal 2 - Client
   npm run client
   ```

7. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📁 Project Structure

```
PublicBooth/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── index.js        # App entry point
│   └── package.json
├── models/                 # MongoDB models
│   ├── User.js
│   ├── Poll.js
│   └── Vote.js
├── routes/                 # API routes
│   ├── auth.js
│   ├── polls.js
│   └── votes.js
├── middleware/             # Express middleware
│   └── auth.js
├── server.js              # Express server
├── package.json
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/friends/add` - Add friend
- `GET /api/auth/friends` - Get user's friends

### Polls
- `GET /api/polls` - Get all polls (with filters)
- `POST /api/polls` - Create new poll
- `GET /api/polls/:id` - Get specific poll
- `PUT /api/polls/:id` - Update poll
- `DELETE /api/polls/:id` - Delete poll
- `GET /api/polls/user/:userId` - Get user's polls
- `GET /api/polls/analytics/:id` - Get poll analytics

### Votes
- `POST /api/votes` - Cast vote
- `GET /api/votes/poll/:pollId` - Get poll votes
- `GET /api/votes/user` - Get user's voting history
- `DELETE /api/votes/:voteId` - Delete vote
- `GET /api/votes/analytics/:pollId` - Get voting analytics

## 🎨 Features in Detail

### Real-time Updates
- Socket.io integration for live vote updates
- Automatic UI updates when votes are cast
- Real-time poll creation notifications

### Poll Types
- **Public Polls**: Visible to everyone
- **Private Polls**: Only visible to creator and friends
- **Authenticated Polls**: Require login to vote
- **Anonymous Polls**: No registration required

### Voting System
- IP-based vote limiting
- Session-based vote tracking
- Multiple vote support (optional)
- Vote deletion (for poll creators)

### Analytics
- Vote distribution charts
- Time-based voting patterns
- Unique voter statistics
- Real-time analytics dashboard

## 🛠️ Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Socket.io-client** - Real-time client
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Icons** - Icon library
- **Recharts** - Data visualization
- **React Hot Toast** - Notifications

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS configuration
- Helmet.js security headers
- IP and session-based vote limiting

## 📱 Responsive Design

- Mobile-first approach
- Responsive navigation
- Touch-friendly interfaces
- Optimized for all screen sizes

## 🚀 Deployment

### Heroku
1. Create a Heroku app
2. Set environment variables
3. Deploy with `git push heroku main`

### Vercel (Frontend)
1. Connect GitHub repository
2. Set build command: `cd client && npm run build`
3. Deploy

### MongoDB Atlas
1. Create MongoDB Atlas cluster
2. Update `MONGODB_URI` in environment variables
3. Configure network access

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

## 🎯 Roadmap

- [ ] Email notifications
- [ ] Poll templates
- [ ] Advanced analytics
- [ ] Mobile app
- [ ] Social media integration
- [ ] Poll embedding
- [ ] Multi-language support

---

**Built with ❤️ using modern web technologies**

