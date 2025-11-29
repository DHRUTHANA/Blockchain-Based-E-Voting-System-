 import React, { useState, useEffect } from 'react';
import { Settings, Users, BarChart3, Shield, Plus, Calendar, LogOut, CheckCircle } from 'lucide-react';
import { Election, Voter } from '../types/voting';
import { storageService } from '../services/storage';
import { votingBlockchain } from '../services/blockchain';
import CandidateManagement from './CandidateManagement';
import ElectionManagement from './ElectionManagement';

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'elections' | 'voters' | 'blockchain' | 'candidates'>('overview');
  const [elections, setElections] = useState<Election[]>([]);
  const [voters, setVoters] = useState<Voter[]>([]);
  const [stats, setStats] = useState({
    totalVoters: 0,
    totalElections: 0,
    activeElections: 0,
    totalVotes: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const electionsData = storageService.getElections();
    const votersData = storageService.getVoters();
    
    setElections(electionsData);
    setVoters(votersData);
    
    setStats({
      totalVoters: votersData.length,
      totalElections: electionsData.length,
      activeElections: electionsData.filter(e => e.isActive).length,
      totalVotes: votingBlockchain.getAllVotes().length,
    });
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'elections', name: 'Elections', icon: Calendar },
    { id: 'candidates', name: 'Candidates', icon: Users },
    { id: 'voters', name: 'Voters', icon: Users },
    { id: 'blockchain', name: 'Blockchain', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Settings className="w-8 h-8 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-800">Admin Dashboard</h1>
            </div>
            <div className="text-sm text-gray-500">
              E-Voting System Administration
            </div>
            <button
              onClick={onLogout}
              className="text-red-600 hover:text-red-700 flex items-center space-x-1 text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center">
                  <Users className="w-8 h-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Voters</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalVoters}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center">
                  <Calendar className="w-8 h-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Active Elections</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.activeElections}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center">
                  <BarChart3 className="w-8 h-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Votes</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalVotes}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center">
                  <Shield className="w-8 h-8 text-red-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Blockchain Status</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {votingBlockchain.isChainValid() ? 'Valid' : 'Invalid'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {votingBlockchain.getAllVotes().slice(-5).reverse().map((vote, index) => (
                    <div key={vote.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-800">Vote Cast</p>
                        <p className="text-sm text-gray-600">{new Date(vote.timestamp).toLocaleString()}</p>
                      </div>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                  ))}
                  {votingBlockchain.getAllVotes().length === 0 && (
                    <p className="text-gray-500 text-center py-4">No votes cast yet</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">System Health</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Blockchain Integrity</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      votingBlockchain.isChainValid() 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {votingBlockchain.isChainValid() ? 'Valid' : 'Invalid'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Blocks</span>
                    <span className="font-semibold">{votingBlockchain.getChain().length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Verified Voters</span>
                    <span className="font-semibold">{voters.filter(v => v.isVerified).length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Elections Tab */}
        {activeTab === 'elections' && (
          <ElectionManagement />
        )}

        {/* Candidates Tab */}
        {activeTab === 'candidates' && (
          <CandidateManagement />
        )}

        {/* Voters Tab */}
        {activeTab === 'voters' && (
          <div className="bg-white rounded-xl shadow-md">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Registered Voters</h3>
            </div>
            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Registration Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Voted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {voters.map((voter) => (
                      <tr key={voter.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="font-medium text-gray-800">
                            {voter.firstName} {voter.lastName}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">{voter.email}</td>
                        <td className="py-3 px-4 text-gray-600">
                          {new Date(voter.registrationDate).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            voter.isVerified 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {voter.isVerified ? 'Verified' : 'Pending'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            voter.hasVoted 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {voter.hasVoted ? 'Yes' : 'No'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Blockchain Tab */}
        {activeTab === 'blockchain' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center space-x-2">
                <Shield className="w-5 h-5 text-blue-600" />
                <span>Blockchain Status</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <div className="text-3xl font-bold text-gray-800">{votingBlockchain.getChain().length}</div>
                  <div className="text-sm text-gray-600">Total Blocks</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <div className="text-3xl font-bold text-gray-800">{votingBlockchain.getAllVotes().length}</div>
                  <div className="text-sm text-gray-600">Total Votes</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <div className={`text-3xl font-bold ${
                    votingBlockchain.isChainValid() ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {votingBlockchain.isChainValid() ? '✓' : '✗'}
                  </div>
                  <div className="text-sm text-gray-600">Chain Validity</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Blockchain Explorer</h3>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {votingBlockchain.getChain().reverse().map((block) => (
                  <div key={block.index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-800">Block #{block.index}</h4>
                      <span className="text-sm text-gray-500">
                        {new Date(block.timestamp).toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="font-medium">Hash:</span>
                          <div className="font-mono text-xs break-all">{block.hash}</div>
                        </div>
                        <div>
                          <span className="font-medium">Previous Hash:</span>
                          <div className="font-mono text-xs break-all">{block.previousHash}</div>
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Votes in Block:</span> {block.votes.length}
                      </div>
                      <div>
                        <span className="font-medium">Nonce:</span> {block.nonce}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;