import React, { useState, useEffect } from 'react';
import { BarChart3, Shield, Users, CheckCircle, Eye } from 'lucide-react';
import { Election, Candidate } from '../types/voting';
import { storageService } from '../services/storage';
import { votingBlockchain } from '../services/blockchain';

interface ElectionResultsProps {
  election: Election;
}

const ElectionResults: React.FC<ElectionResultsProps> = ({ election }) => {
  const [results, setResults] = useState<Candidate[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [blockchainValid, setBlockchainValid] = useState(true);
  const [showBlockchainDetails, setShowBlockchainDetails] = useState(false);

  useEffect(() => {
    loadResults();
    verifyBlockchain();
  }, [election]);

  const loadResults = () => {
    const elections = storageService.getElections();
    const currentElection = elections.find(e => e.id === election.id);
    
    if (currentElection) {
      const sortedCandidates = [...currentElection.candidates].sort((a, b) => b.votes - a.votes);
      setResults(sortedCandidates);
      setTotalVotes(currentElection.totalVotes);
    }
  };

  const verifyBlockchain = () => {
    const isValid = votingBlockchain.isChainValid();
    setBlockchainValid(isValid);
  };

  const getVotePercentage = (votes: number): number => {
    return totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
  };

  const getWinner = (): Candidate | null => {
    return results.length > 0 ? results[0] : null;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <BarChart3 className="w-16 h-16 text-green-600 mx-auto mb-4" />
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Election Results</h1>
        <h2 className="text-2xl text-gray-600 mb-4">{election.title}</h2>
        
        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span className="text-gray-600">Total Votes: <strong>{totalVotes}</strong></span>
          </div>
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-green-600" />
            <span className="text-gray-600">
              Blockchain Status: 
              <strong className={blockchainValid ? 'text-green-600' : 'text-red-600'}>
                {blockchainValid ? ' Verified' : ' Error'}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Winner Announcement */}
      {totalVotes > 0 && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6">
          <div className="text-center">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Election Winner</h3>
            <div className="text-3xl font-bold text-green-600 mb-1">{getWinner()?.name}</div>
            <div className="text-lg text-gray-600">{getWinner()?.party}</div>
            <div className="text-sm text-gray-500 mt-2">
              {getWinner()?.votes} votes ({getVotePercentage(getWinner()?.votes || 0)}%)
            </div>
          </div>
        </div>
      )}

      {/* Results Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Detailed Results</h3>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            {results.map((candidate, index) => (
              <div key={candidate.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-lg font-bold">
                      {index + 1}
                    </span>
                  </div>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-800">{candidate.name}</h4>
                      <p className="text-blue-600 text-sm font-medium">{candidate.party}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-800">{candidate.votes}</div>
                      <div className="text-sm text-gray-500">{getVotePercentage(candidate.votes)}%</div>
                    </div>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${getVotePercentage(candidate.votes)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Blockchain Verification */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <span>Blockchain Verification</span>
          </h3>
          <button
            onClick={() => setShowBlockchainDetails(!showBlockchainDetails)}
            className="text-blue-600 hover:text-blue-700 text-sm flex items-center space-x-1"
          >
            <Eye className="w-4 h-4" />
            <span>{showBlockchainDetails ? 'Hide' : 'View'} Details</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-800">{votingBlockchain.getChain().length}</div>
            <div className="text-sm text-gray-600">Total Blocks</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-800">{votingBlockchain.getAllVotes().length}</div>
            <div className="text-sm text-gray-600">Total Votes</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className={`text-2xl font-bold ${blockchainValid ? 'text-green-600' : 'text-red-600'}`}>
              {blockchainValid ? '✓' : '✗'}
            </div>
            <div className="text-sm text-gray-600">Chain Valid</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-800">256</div>
            <div className="text-sm text-gray-600">Hash Length</div>
          </div>
        </div>

        {showBlockchainDetails && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-3">Recent Blocks</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {votingBlockchain.getChain().slice(-5).reverse().map((block, index) => (
                <div key={block.index} className="bg-white p-3 rounded border text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="font-medium text-gray-600">Block #{block.index}</span>
                      <div className="text-gray-500">Votes: {block.votes.length}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-gray-600">
                        {block.hash.substring(0, 16)}...
                      </div>
                      <div className="text-gray-500">
                        {new Date(block.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ElectionResults;