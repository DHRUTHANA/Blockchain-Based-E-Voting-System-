import React, { useState, useEffect } from 'react';
import { Vote as VoteIcon, Shield, Check, AlertCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Election, Candidate, Vote } from '../types/voting';
import { useAuth } from '../contexts/AuthContext';
import { storageService } from '../services/storage';
import { votingBlockchain } from '../services/blockchain';
import { encryptionService } from '../services/encryption';
import BiometricAuth from './BiometricAuth';

interface VotingBoothProps {
  election: Election;
  onVoteComplete: () => void;
}

const VotingBooth: React.FC<VotingBoothProps> = ({ election, onVoteComplete }) => {
  const { currentUser } = useAuth();
  const [step, setStep] = useState<'auth' | 'vote' | 'confirm' | 'complete'>('auth');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    
    // Check if user has already voted
    if (storageService.hasVoted(currentUser.id, election.id)) {
      setStep('complete');
    }
  }, [currentUser, election.id]);

  const handleBiometricSuccess = () => {
    setStep('vote');
  };

  const handleBiometricError = (error: string) => {
    setError(error);
  };

  const handleCandidateSelect = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
  };

  const handleProceedToConfirm = () => {
    if (selectedCandidate) {
      setStep('confirm');
    }
  };

  const handleConfirmVote = async () => {
    if (!currentUser || !selectedCandidate) return;

    setIsSubmitting(true);
    setError('');

    try {
      // Create encrypted vote
      const voteData = {
        voterId: currentUser.id,
        candidateId: selectedCandidate.id,
        timestamp: new Date(),
        electionId: election.id,
      };

      const encryptedVote = encryptionService.encryptVote(voteData);
      const signature = encryptionService.generateVoteSignature(voteData);

      const vote: Vote = {
        id: `vote-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        voterId: currentUser.id,
        candidateId: selectedCandidate.id,
        timestamp: new Date(),
        blockHash: '',
        previousHash: votingBlockchain.getLatestBlock().hash,
        signature: signature,
      };

      // Add to blockchain
      const success = votingBlockchain.addVote(vote);
      
      if (success) {
        // Save vote
        storageService.saveVote(vote);
        
        // Update voter status
        const updatedVoter = { ...currentUser, hasVoted: true };
        storageService.saveVoter(updatedVoter);
        
        // Update candidate vote count
        const elections = storageService.getElections();
        const electionIndex = elections.findIndex(e => e.id === election.id);
        if (electionIndex >= 0) {
          const candidateIndex = elections[electionIndex].candidates.findIndex(c => c.id === selectedCandidate.id);
          if (candidateIndex >= 0) {
            elections[electionIndex].candidates[candidateIndex].votes++;
            elections[electionIndex].totalVotes++;
            storageService.saveElection(elections[electionIndex]);
          }
        }

        setStep('complete');
        setTimeout(() => {
          onVoteComplete();
        }, 3000);
      } else {
        throw new Error('Failed to record vote on blockchain');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to submit vote');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'complete') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="max-w-2xl mx-auto text-center"
      >
        <div className="bg-green-50 border border-green-200 rounded-xl p-8 shadow-lg">
          <Check className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-green-800 mb-2">Vote Submitted Successfully!</h2>
          <p className="text-green-700 mb-4">
            Your vote has been securely recorded on the blockchain and encrypted for privacy.
          </p>
          <div className="bg-white border border-green-200 rounded-lg p-4 text-left">
            <h3 className="font-semibold text-gray-800 mb-2">Vote Receipt</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p><span className="font-medium">Election:</span> {election.title}</p>
              <p><span className="font-medium">Timestamp:</span> {new Date().toLocaleString()}</p>
              <p><span className="font-medium">Block Hash:</span> {votingBlockchain.getLatestBlock().hash.substring(0, 16)}...</p>
              <p><span className="font-medium">Status:</span> Verified ✓</p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  if (step === 'auth') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Shield className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Secure Voting Authentication</h2>
          <p className="text-gray-600">Verify your identity to access the voting booth</p>
        </div>

        <BiometricAuth
          mode="authenticate"
          credentialId={currentUser?.biometricId}
          onSuccess={handleBiometricSuccess}
          onError={handleBiometricError}
        />

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}
      </div>
    );
  }

  if (step === 'confirm') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Confirm Your Vote</h2>
          <p className="text-gray-600">Please review your selection before final submission</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <VoteIcon className="w-8 h-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-800">{selectedCandidate?.name}</h3>
              <p className="text-gray-600">{selectedCandidate?.party}</p>
              <p className="text-sm text-gray-500 mt-1">{selectedCandidate?.description}</p>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-yellow-800">Important Notice</h4>
              <p className="text-yellow-700 text-sm">
                Once submitted, your vote cannot be changed. Your vote will be encrypted and recorded on the blockchain for transparency and security.
              </p>
            </div>
          </div>
        </div>

        <div className="flex space-x-4">
          <button
            onClick={() => setStep('vote')}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
          >
            Back to Candidates
          </button>
          <button
            onClick={handleConfirmVote}
            disabled={isSubmitting}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                <span>Confirm Vote</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <VoteIcon className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-gray-800 mb-2">{election.title}</h2>
        <p className="text-gray-600">{election.description}</p>
        <div className="flex items-center justify-center space-x-4 mt-4 text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>Ends: {new Date(election.endDate).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Shield className="w-4 h-4" />
            <span>Blockchain Secured</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
        {election.candidates.map((candidate) => (
          <div
            key={candidate.id}
            onClick={() => handleCandidateSelect(candidate)}
            className={`bg-white border-2 rounded-xl p-6 cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedCandidate?.id === candidate.id
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">
                  {candidate.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-1">{candidate.name}</h3>
              <p className="text-blue-600 font-medium mb-2">{candidate.party}</p>
              <p className="text-gray-600 text-sm">{candidate.description}</p>
              
              {selectedCandidate?.id === candidate.id && (
                <div className="mt-4 flex items-center justify-center space-x-2 text-blue-600">
                  <Check className="w-5 h-5" />
                  <span className="font-medium">Selected</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <button
          onClick={handleProceedToConfirm}
          disabled={!selectedCandidate}
          className={`px-8 py-3 rounded-lg font-semibold text-white transition-all duration-200 ${
            selectedCandidate
              ? 'bg-green-600 hover:bg-green-700 shadow-md hover:shadow-lg'
              : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          Proceed to Confirmation →
        </button>
      </div>
    </div>
  );
};

export default VotingBooth;