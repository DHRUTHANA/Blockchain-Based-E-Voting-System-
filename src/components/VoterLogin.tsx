import React, { useState } from 'react';
import { LogIn, Mail, Shield } from 'lucide-react';
import { storageService } from '../services/storage';
import { useAuth } from '../contexts/AuthContext';
import BiometricAuth from './BiometricAuth';

const VoterLogin: React.FC = () => {
  const { login } = useAuth();
  const [step, setStep] = useState<'email' | 'biometric'>('email');
  const [email, setEmail] = useState('');
  const [voter, setVoter] = useState<any>(null);
  const [error, setError] = useState('');

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const foundVoter = storageService.getVoterByEmail(email);
    if (!foundVoter) {
      setError('No voter found with this email address');
      return;
    }

    if (!foundVoter.isVerified) {
      setError('Your voter registration is not yet verified');
      return;
    }

    setVoter(foundVoter);
    setStep('biometric');
  };

  const handleBiometricSuccess = () => {
    login(voter);
  };

  const handleBiometricError = (error: string) => {
    setError(error);
  };

  if (step === 'biometric') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Biometric Verification</h2>
          <p className="text-gray-600">Welcome back, {voter?.firstName} {voter?.lastName}</p>
        </div>

        <BiometricAuth
          mode="authenticate"
          credentialId={voter?.biometricId}
          onSuccess={handleBiometricSuccess}
          onError={handleBiometricError}
        />

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <button
          onClick={() => setStep('email')}
          className="mt-6 w-full text-gray-600 hover:text-gray-800 text-sm"
        >
          ← Back to email
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <LogIn className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Voter Login</h2>
        <p className="text-gray-600">Enter your registered email to access the voting system</p>
      </div>

      <form onSubmit={handleEmailSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <Mail className="w-4 h-4 inline mr-2" />
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="your.email@domain.com"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
        >
          <Shield className="w-5 h-5" />
          <span>Continue to Biometric Auth</span>
        </button>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}
      </form>
    </div>
  );
};

export default VoterLogin;