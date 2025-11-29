import React, { useState } from 'react';
import { UserPlus, Mail, User, Shield } from 'lucide-react';
import { Voter } from '../types/voting';
import { storageService } from '../services/storage';
import BiometricAuth from './BiometricAuth';

interface VoterRegistrationProps {
  onRegistrationComplete: (voter: Voter) => void;
}

const VoterRegistration: React.FC<VoterRegistrationProps> = ({ onRegistrationComplete }) => {
  const [step, setStep] = useState<'details' | 'biometric'>('details');
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tempVoterId, setTempVoterId] = useState<string>('');

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    // Check if email already exists
    if (formData.email && storageService.getVoterByEmail(formData.email)) {
      newErrors.email = 'A voter with this email is already registered';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitDetails = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      const voterId = `voter-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      setTempVoterId(voterId);
      setStep('biometric');
    }
  };

  const handleBiometricSuccess = (credentialId: string) => {
    const newVoter: Voter = {
      id: tempVoterId,
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
      biometricId: credentialId,
      isVerified: true,
      hasVoted: false,
      registrationDate: new Date(),
    };

    storageService.saveVoter(newVoter);
    onRegistrationComplete(newVoter);
  };

  const handleBiometricError = (error: string) => {
    setErrors({ biometric: error });
  };

  if (step === 'biometric') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Step 2: Biometric Security</h2>
          <p className="text-gray-600">Complete your registration with biometric authentication</p>
        </div>

        <BiometricAuth
          mode="register"
          userId={tempVoterId}
          onSuccess={handleBiometricSuccess}
          onError={handleBiometricError}
        />

        {errors.biometric && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {errors.biometric}
          </div>
        )}

        <button
          onClick={() => setStep('details')}
          className="mt-6 w-full text-gray-600 hover:text-gray-800 text-sm"
        >
          ← Back to details
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <UserPlus className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Voter Registration</h2>
        <p className="text-gray-600">Register to participate in secure elections</p>
      </div>

      <form onSubmit={handleSubmitDetails} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <Mail className="w-4 h-4 inline mr-2" />
            Email Address
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="your.email@domain.com"
          />
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-2" />
              First Name
            </label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                errors.firstName ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="First Name"
            />
            {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Last Name
            </label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                errors.lastName ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Last Name"
            />
            {errors.lastName && <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
        >
          <Shield className="w-5 h-5" />
          <span>Continue to Biometric Setup</span>
        </button>
      </form>
    </div>
  );
};

export default VoterRegistration;