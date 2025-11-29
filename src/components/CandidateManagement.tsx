import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Save, X, User, Users, FileText } from 'lucide-react';
import { Election, Candidate } from '../types/voting';
import { storageService } from '../services/storage';

const CandidateManagement: React.FC = () => {
  const [elections, setElections] = useState<Election[]>([]);
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<string | null>(null);
  const [newCandidate, setNewCandidate] = useState({
    name: '',
    party: '',
    description: ''
  });
  const [isAddingCandidate, setIsAddingCandidate] = useState(false);

  useEffect(() => {
    loadElections();
  }, []);

  const loadElections = () => {
    const electionsData = storageService.getElections();
    setElections(electionsData);
    if (electionsData.length > 0 && !selectedElection) {
      setSelectedElection(electionsData[0]);
    }
  };

  const handleUpdateCandidate = (candidateId: string, updatedData: Partial<Candidate>) => {
    if (!selectedElection) return;

    const updatedElection = {
      ...selectedElection,
      candidates: selectedElection.candidates.map(candidate =>
        candidate.id === candidateId
          ? { ...candidate, ...updatedData }
          : candidate
      )
    };

    storageService.saveElection(updatedElection);
    setSelectedElection(updatedElection);
    setEditingCandidate(null);
    loadElections();
  };

  const handleAddCandidate = () => {
    if (!selectedElection || !newCandidate.name.trim()) return;

    const candidate: Candidate = {
      id: `candidate-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: newCandidate.name.trim(),
      party: newCandidate.party.trim(),
      description: newCandidate.description.trim(),
      votes: 0
    };

    const updatedElection = {
      ...selectedElection,
      candidates: [...selectedElection.candidates, candidate]
    };

    storageService.saveElection(updatedElection);
    setSelectedElection(updatedElection);
    setNewCandidate({ name: '', party: '', description: '' });
    setIsAddingCandidate(false);
    loadElections();
  };

  const handleDeleteCandidate = (candidateId: string) => {
    if (!selectedElection) return;
    
    if (confirm('Are you sure you want to delete this candidate? This action cannot be undone.')) {
      const updatedElection = {
        ...selectedElection,
        candidates: selectedElection.candidates.filter(c => c.id !== candidateId)
      };

      storageService.saveElection(updatedElection);
      setSelectedElection(updatedElection);
      loadElections();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
          <Users className="w-6 h-6 text-blue-600" />
          <span>Candidate Management</span>
        </h2>

        {/* Election Selector */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Select Election
          </label>
          <select
            value={selectedElection?.id || ''}
            onChange={(e) => {
              const election = elections.find(el => el.id === e.target.value);
              setSelectedElection(election || null);
            }}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {elections.map(election => (
              <option key={election.id} value={election.id}>
                {election.title}
              </option>
            ))}
          </select>
        </div>

        {selectedElection && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Candidates for {selectedElection.title}
              </h3>
              <button
                onClick={() => setIsAddingCandidate(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Candidate</span>
              </button>
            </div>

            {/* Add New Candidate Form */}
            {isAddingCandidate && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-gray-800 mb-3">Add New Candidate</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Candidate Name
                    </label>
                    <input
                      type="text"
                      value={newCandidate.name}
                      onChange={(e) => setNewCandidate(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter candidate name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Party
                    </label>
                    <input
                      type="text"
                      value={newCandidate.party}
                      onChange={(e) => setNewCandidate(prev => ({ ...prev, party: e.target.value }))}
                      className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter party name"
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newCandidate.description}
                    onChange={(e) => setNewCandidate(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Enter candidate description"
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleAddCandidate}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium flex items-center space-x-1"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Candidate</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsAddingCandidate(false);
                      setNewCandidate({ name: '', party: '', description: '' });
                    }}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded text-sm font-medium flex items-center space-x-1"
                  >
                    <X className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            )}

            {/* Candidates List */}
            <div className="space-y-4">
              {selectedElection.candidates.map((candidate) => (
                <div key={candidate.id} className="border border-gray-200 rounded-lg p-4">
                  {editingCandidate === candidate.id ? (
                    <EditCandidateForm
                      candidate={candidate}
                      onSave={(updatedData) => handleUpdateCandidate(candidate.id, updatedData)}
                      onCancel={() => setEditingCandidate(null)}
                    />
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-lg font-bold">
                            {candidate.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold text-gray-800">{candidate.name}</h4>
                          <p className="text-blue-600 font-medium">{candidate.party}</p>
                          <p className="text-gray-600 text-sm">{candidate.description}</p>
                          <p className="text-gray-500 text-sm">Votes: {candidate.votes}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingCandidate(candidate.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm flex items-center space-x-1"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteCandidate(candidate.id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm flex items-center space-x-1"
                        >
                          <X className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface EditCandidateFormProps {
  candidate: Candidate;
  onSave: (updatedData: Partial<Candidate>) => void;
  onCancel: () => void;
}

const EditCandidateForm: React.FC<EditCandidateFormProps> = ({ candidate, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: candidate.name,
    party: candidate.party,
    description: candidate.description
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <User className="w-4 h-4 inline mr-1" />
            Candidate Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Users className="w-4 h-4 inline mr-1" />
            Party
          </label>
          <input
            type="text"
            value={formData.party}
            onChange={(e) => setFormData(prev => ({ ...prev, party: e.target.value }))}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          <FileText className="w-4 h-4 inline mr-1" />
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows={3}
          required
        />
      </div>
      <div className="flex space-x-2">
        <button
          type="submit"
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium flex items-center space-x-1"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded text-sm font-medium flex items-center space-x-1"
        >
          <X className="w-4 h-4" />
          <span>Cancel</span>
        </button>
      </div>
    </form>
  );
};

export default CandidateManagement;