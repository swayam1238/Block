import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from './ui/card';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center">
        {/* Hero Section */}
        <div className="mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Decentralized Question Paper
            <span className="block text-primary-400">Generation System</span>
          </h1>
          <p className="text-xl text-secondary-300 max-w-2xl mx-auto">
            A blockchain-powered platform for creating, managing, and distributing 
            educational question papers with AI assistance and decentralized storage.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-secondary-800 border-secondary-700">
            <CardHeader>
              <CardTitle className="text-primary-400">🔗 Blockchain</CardTitle>
              <CardDescription className="text-secondary-300">
                Secure, transparent, and tamper-proof question paper management
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-secondary-800 border-secondary-700">
            <CardHeader>
              <CardTitle className="text-primary-400">🤖 AI Powered</CardTitle>
              <CardDescription className="text-secondary-300">
                Intelligent question generation, quality analysis, and content validation
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-secondary-800 border-secondary-700">
            <CardHeader>
              <CardTitle className="text-primary-400">📚 Educational</CardTitle>
              <CardDescription className="text-secondary-300">
                Designed for educators, contributors, and educational institutions
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4 md:space-y-0 md:space-x-6">
          <Link to="/login">
            <Button size="lg" className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 text-lg">
              🔐 Login
            </Button>
          </Link>
          
          <Link to="/register">
            <Button size="lg" variant="outline" className="border-primary-400 text-primary-400 hover:bg-primary-400 hover:text-white px-8 py-3 text-lg">
              📝 Register
            </Button>
          </Link>
        </div>

        {/* Role Information */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          <Card className="bg-secondary-800 border-secondary-700">
            <CardHeader>
              <CardTitle className="text-green-400">👨‍💻 Contributor</CardTitle>
              <CardDescription className="text-secondary-300">
                Submit questions, participate in discussions, and earn rewards
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-secondary-800 border-secondary-700">
            <CardHeader>
              <CardTitle className="text-blue-400">👑 Admin</CardTitle>
              <CardDescription className="text-secondary-300">
                Manage users, approve content, and oversee system operations
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-secondary-800 border-secondary-700">
            <CardHeader>
              <CardTitle className="text-purple-400">🏫 College Rep</CardTitle>
              <CardDescription className="text-secondary-300">
                Access question papers, manage institutional content, and report issues
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Footer */}
        <div className="mt-16 text-secondary-400">
          <p>Built with ❤️ using React, Solidity, and AI</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
