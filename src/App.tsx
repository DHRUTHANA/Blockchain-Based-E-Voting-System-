import React, { useState, useEffect } from 'react';
import { Vote, Shield, BarChart3, Settings, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import VoterRegistration from './components/VoterRegistration';
import VoterLogin from './components/VoterLogin';
import VotingBooth from './components/VotingBooth';
import ElectionResults from './components/ElectionResults';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import { storageService } from './services/storage';
import { Election, Voter } from './types/voting';

type AppView = 'home' | 'register' | 'login' | 'vote' | 'results' | 'admin';

const AppContent: React.FC = () => {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [activeElection, setActiveElection] = useState<Election | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  useEffect(() => {
    // Initialize demo data
    storageService.initializeDemoData();
    
    // Load active election
    const election = storageService.getActiveElection();
    setActiveElection(election);

    // Check admin access (simplified for demo)
    setIsAdmin(currentUser?.email === 'admin@voting.gov');
    
    // Check if admin is already authenticated
    const adminAuth = localStorage.getItem('admin_authenticated');
    setIsAdminAuthenticated(adminAuth === 'true');
  }, [currentUser]);

  const handleRegistrationComplete = (voter: Voter) => {
    setCurrentView('login');
  };

  const handleVoteComplete = () => {
    setCurrentView('results');
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem('admin_authenticated');
    setIsAdminAuthenticated(false);
    setCurrentView('home');
  };

  const handleAdminLogin = () => {
    setIsAdminAuthenticated(true);
    setCurrentView('admin');
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('admin_authenticated');
    setIsAdminAuthenticated(false);
    setCurrentView('home');
  };

  // Admin view
  if (currentView === 'admin') {
    if (!isAdminAuthenticated) {
      return <AdminLogin onLoginSuccess={handleAdminLogin} />;
    }
    return <AdminDashboard onLogout={handleAdminLogout} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50 relative overflow-hidden">
      {/* Indian-themed background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-32 h-32 border-4 border-orange-400 rounded-full"></div>
        <div className="absolute top-20 right-20 w-24 h-24 border-4 border-green-500 rounded-full"></div>
        <div className="absolute bottom-20 left-1/4 w-20 h-20 border-4 border-orange-400 rounded-full"></div>
        <div className="absolute bottom-10 right-1/3 w-16 h-16 border-4 border-green-500 rounded-full"></div>
      </div>

      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="bg-white shadow-lg border-b border-orange-200 relative z-10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-orange-500" />
              <h1 className="text-xl font-bold text-gray-800">SecureVote</h1>
              <span className="text-sm bg-orange-100 text-orange-800 px-2 py-1 rounded-full border border-orange-300">
                Blockchain Secured
              </span>
            </div>
            
            <nav className="flex items-center space-x-4">
              {isAuthenticated && (
                <>
                  <span className="text-sm text-gray-600">
                    Welcome, {currentUser?.firstName}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="text-red-600 hover:text-red-700 flex items-center space-x-1"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">Logout</span>
                  </button>
                </>
              )}
              
              {!isAuthenticated && (
                <button
                  onClick={() => setCurrentView('admin')}
                  className="text-gray-600 hover:text-gray-800 flex items-center space-x-1"
                >
                  <Settings className="w-4 h-4" />
                  <span className="text-sm">Admin</span>
                </button>
              )}
            </nav>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Home/Landing View */}
        {currentView === 'home' && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-center space-y-8"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="space-y-4"
            >
              <Vote className="w-20 h-20 text-orange-500 mx-auto drop-shadow-lg" />
              <h2 className="text-5xl font-bold text-gray-800">SecureVote</h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                The future of democracy: Blockchain-secured elections with biometric authentication
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
            >
              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="bg-white p-6 rounded-xl shadow-lg text-center border border-orange-100 hover:shadow-xl"
              >
                <Shield className="w-12 h-12 text-orange-500 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Blockchain Security</h3>
                <p className="text-gray-600 text-sm">
                  Every vote is cryptographically secured and recorded on an immutable blockchain
                </p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="bg-white p-6 rounded-xl shadow-lg text-center border border-green-100 hover:shadow-xl"
              >
                <Vote className="w-12 h-12 text-green-600 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Biometric Auth</h3>
                <p className="text-gray-600 text-sm">
                  Advanced fingerprint and facial recognition ensures only verified voters participate
                </p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="bg-white p-6 rounded-xl shadow-lg text-center border border-orange-100 hover:shadow-xl"
              >
                <BarChart3 className="w-12 h-12 text-orange-500 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Real-time Results</h3>
                <p className="text-gray-600 text-sm">
                  Transparent, verifiable election results with complete audit trail
                </p>
              </motion.div>
            </motion.div>

            {!isAuthenticated && (
              <div className="space-y-4">
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => setCurrentView('login')}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200 flex items-center space-x-2"
                  >
                    <Vote className="w-5 h-5" />
                    <span>Cast Your Vote</span>
                  </button>
                  
                  <button
                    onClick={() => setCurrentView('register')}
                    className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
                  >
                    Register to Vote
                  </button>
                </div>

                <button
                  onClick={() => setCurrentView('results')}
                  className="text-blue-600 hover:text-blue-700 text-sm flex items-center justify-center space-x-1"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>View Election Results</span>
                </button>
              </div>
            )}

            {isAuthenticated && activeElection && !storageService.hasVoted(currentUser!.id, activeElection.id) && (
              <div className="space-y-4">
                <button
                  onClick={() => setCurrentView('vote')}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-12 rounded-xl transition-colors duration-200 flex items-center space-x-2 mx-auto text-lg"
                >
                  <Vote className="w-6 h-6" />
                  <span>Enter Voting Booth</span>
                </button>
              </div>
            )}

            {isAuthenticated && activeElection && storageService.hasVoted(currentUser!.id, activeElection.id) && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-green-800 mb-2">Thank You for Voting!</h3>
                <p className="text-green-700">You have successfully cast your vote in {activeElection.title}</p>
                <button
                  onClick={() => setCurrentView('results')}
                  className="mt-4 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200"
                >
                  View Results
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* Registration View */}
        {currentView === 'register' && (
          <div>
            <button
              onClick={() => setCurrentView('home')}
              className="mb-6 text-gray-600 hover:text-gray-800 text-sm"
            >
              ← Back to Home
            </button>
            <VoterRegistration onRegistrationComplete={handleRegistrationComplete} />
          </div>
        )}

        {/* Login View */}
        {currentView === 'login' && (
          <div>
            <button
              onClick={() => setCurrentView('home')}
              className="mb-6 text-gray-600 hover:text-gray-800 text-sm"
            >
              ← Back to Home
            </button>
            <VoterLogin />
          </div>
        )}

        {/* Voting View */}
        {currentView === 'vote' && activeElection && isAuthenticated && (
          <div>
            <button
              onClick={() => setCurrentView('home')}
              className="mb-6 text-gray-600 hover:text-gray-800 text-sm"
            >
              ← Back to Home
            </button>
            <VotingBooth election={activeElection} onVoteComplete={handleVoteComplete} />
          </div>
        )}

        {/* Results View */}
        {currentView === 'results' && activeElection && (
          <div>
            <button
              onClick={() => setCurrentView('home')}
              className="mb-6 text-gray-600 hover:text-gray-800 text-sm"
            >
              ← Back to Home
            </button>
            <ElectionResults election={activeElection} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-600 text-sm">
            <p>&copy; 2024 SecureVote - Blockchain-Secured Democracy</p>
            <p className="mt-1">All votes are encrypted and verified on the blockchain</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;