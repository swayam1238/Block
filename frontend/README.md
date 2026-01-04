# Decentralized Question Paper System - Frontend

A modern React-based frontend for the Decentralized Question Paper Generation & Distribution System.

## 🚀 Features

- **Role-based Authentication**: Contributor, Admin, and College Representative dashboards
- **Modern UI/UX**: Dark theme with Tailwind CSS and responsive design
- **Blockchain Integration**: MetaMask wallet connection and blockchain state management
- **Responsive Design**: Mobile-first approach with collapsible sidebar navigation
- **TypeScript**: Full type safety and better development experience

## 🛠️ Tech Stack

- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Lucide React** for icons
- **Recharts** for data visualization (coming soon)

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔧 Development

### Project Structure

```
src/
├── components/
│   ├── admin/           # Admin-specific components
│   ├── auth/            # Authentication components
│   ├── college-rep/     # College representative components
│   ├── common/          # Shared/common components
│   ├── dashboards/      # Dashboard layouts
│   ├── questions/       # Question management
│   ├── analytics/       # Analytics and charts
│   ├── discussion/      # Forum/discussion
│   └── profile/         # User profile management
├── contexts/            # React contexts (Auth, etc.)
├── types/               # TypeScript type definitions
└── App.tsx              # Main application component
```

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## 🎨 UI Components

### Design System

The application uses a custom design system built with Tailwind CSS:

- **Colors**: Primary, secondary, accent, success, warning, and error color palettes
- **Components**: Pre-built button styles, cards, inputs, and navigation components
- **Dark Theme**: Consistent dark theme throughout the application
- **Responsive**: Mobile-first responsive design

### Component Classes

- `.btn-primary` - Primary button styling
- `.btn-secondary` - Secondary button styling
- `.btn-success` - Success button styling
- `.btn-warning` - Warning button styling
- `.btn-error` - Error button styling
- `.card` - Card container styling
- `.input-field` - Input field styling
- `.sidebar` - Sidebar styling
- `.main-content` - Main content area styling

## 🔐 Authentication

The application uses MetaMask for blockchain authentication:

1. **Wallet Connection**: Users connect their MetaMask wallet
2. **Role Selection**: Choose between Contributor, Admin, or College Representative
3. **Blockchain Verification**: User credentials are verified on the blockchain
4. **Session Management**: Authentication state is managed via React Context

## 📱 Responsive Design

- **Mobile**: Collapsible sidebar with overlay navigation
- **Tablet**: Sidebar with responsive breakpoints
- **Desktop**: Full sidebar navigation with hover states

## 🚧 Coming Soon

- **AI/NLP Integration**: Spell-check, grammar-check, and topic validation
- **Question Management**: Full CRUD operations for questions
- **Paper Generation**: AI-assisted question paper creation
- **Analytics Dashboard**: Charts and metrics using Recharts
- **Discussion Forum**: Real-time chat functionality
- **File Upload**: IPFS integration for file storage
- **Blockchain Contracts**: Smart contract integration

## 🔗 Integration Points

- **Backend API**: RESTful API endpoints for data operations
- **Blockchain**: Ethereum/Polygon smart contracts
- **IPFS**: Decentralized file storage
- **AI Services**: NLP and question generation services

## 📄 License

This project is part of the Decentralized Question Paper Generation & Distribution System.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support and questions, please refer to the main project documentation.
