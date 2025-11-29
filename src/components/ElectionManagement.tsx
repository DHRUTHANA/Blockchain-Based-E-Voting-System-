import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Save, X, Calendar, FileText, Users, Clock } from 'lucide-react';
import { Election } from '../types/voting';
import { storageService } from '../services/storage';

const ElectionManagement: React.FC = () => {
  const [elections, setElections] = useState<Election[]>([]);
  const [editingElection, setEditingElection] = useState<string | null>(null);
  const [isAddingElection, setIsAddingElection] = useState(false);
  const [newElection, setNewElection] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    isActive: false
  });

  useEffect(() => {
    loadElections();
  }, []);

  const loadElections = () => {
    const electionsData = storageService.getElections();
    setElections(electionsData);
  };

  const handleAddElection = () => {
    if (!newElection.title.trim() || !newElection.startDate || !newElection.endDate) {
      alert('Please fill in all required fields');
      return;
    }

    const election: Election = {
      id: `election-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: newElection.title.trim(),
      description: newElection.description.trim(),
      startDate: new Date(newElection.startDate),
      endDate: new Date(newElection.endDate),
      isActive: newElection.isActive,
      candidates: [],
      totalVotes: 0
    };

    storageService.saveElection(election);
    setNewElection({ title: '', description: '', startDate: '', endDate: '', isActive: false });
    setIsAddingElection(false);
    loadElections();
  };

  const handleUpdateElection = (electionId: string, updatedData: Partial<Election>) => {
    const election = elections.find(e => e.id === electionId);
    if (!election) return;

    const updatedElection = { ...election, ...updatedData };
    storageService.saveElection(updatedElection);
    setEditingElection(null);
    loadElections();
  };

  const handleDeleteElection = (electionId: string) => {
    if (confirm('Are you sure you want to delete this election? This action cannot be undone.')) {
      const updatedElections = elections.filter(e => e.id !== electionId);
      // Save all remaining elections
      updatedElections.forEach(election => storageService.saveElection(election));
      loadElections();
    }
  };

  const handleToggleActive = (electionId: string) => {
    const election = elections.find(e => e.id === electionId);
    if (!election) return;

    // Deactivate all other elections if activating this one
    if (!election.isActive) {
      elections.forEach(e => {
        if (e.id !== electionId && e.isActive) {
          storageService.saveElection({ ...e, isActive: false });
        }
      });
    }

    const updatedElection = { ...election, isActive: !election.isActive };
    storageService.saveElection(updatedElection);
    loadElections();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
            <Calendar className="w-6 h-6 text-blue-600" />
            <span>Election Management</span>
          </h2>
          <button
            onClick={() => setIsAddingElection(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Election</span>
          </button>
        </div>

        {/* Add New Election Form */}
        {isAddingElection && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Create New Election</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 inline mr-1" />
                  Election Title *
                </label>
                <input
                  type="text"
                  value={newElection.title}
                  onChange={(e) => setNewElection(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter election title"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newElection.description}
                  onChange={(e) => setNewElection(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  placeholder="Enter election description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Start Date *
                </label>
                <input
                  type="datetime-local"
                  value={newElection.startDate}
                  onChange={(e) => setNewElection(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  End Date *
                </label>
                <input
                  type="datetime-local"
                  value={newElection.endDate}
                  onChange={(e) => setNewElection(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newElection.isActive}
                    onChange={(e) => setNewElection(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Set as Active Election</span>
                </label>
                <p className="text-xs text-gray-500 mt-1">
                  Only one election can be active at a time. This will deactivate other elections.
                </p>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleAddElection}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>Create Election</span>
              </button>
              <button
                onClick={() => {
                  setIsAddingElection(false);
                  setNewElection({ title: '', description: '', startDate: '', endDate: '', isActive: false });
                }}
                className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium flex items-center space-x-2"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        )}

        {/* Elections List */}
        <div className="space-y-4">
          {elections.map((election) => (
            <div key={election.id} className="border border-gray-200 rounded-lg p-6">
              {editingElection === election.id ? (
                <EditElectionForm
                  election={election}
                  onSave={(updatedData) => handleUpdateElection(election.id, updatedData)}
                  onCancel={() => setEditingElection(null)}
                />
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-800">{election.title}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        election.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {election.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{election.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Start:</span> {new Date(election.startDate).toLocaleString()}
                      </div>
                      <div>
                        <span className="font-medium">End:</span> {new Date(election.endDate).toLocaleString()}
                      </div>
                      <div>
                        <span className="font-medium">Candidates:</span> {election.candidates.length} | 
                        <span className="font-medium"> Votes:</span> {election.totalVotes}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleToggleActive(election.id)}
                      className={`px-3 py-1 rounded text-sm font-medium ${
                        election.isActive
                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {election.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    
                    <button
                      onClick={() => setEditingElection(election.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm flex items-center space-x-1"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    
                    <button
                      onClick={() => handleDeleteElection(election.id)}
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

          {elections.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No elections created yet. Click "New Election" to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface EditElectionFormProps {
  election: Election;
  onSave: (updatedData: Partial<Election>) => void;
  onCancel: () => void;
}

const EditElectionForm: React.FC<EditElectionFormProps> = ({ election, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: election.title,
    description: election.description,
    startDate: new Date(election.startDate).toISOString().slice(0, 16),
    endDate: new Date(election.endDate).toISOString().slice(0, 16),
    isActive: election.isActive
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.startDate || !formData.endDate) {
      alert('Please fill in all required fields');
      return;
    }

    onSave({
      title: formData.title.trim(),
      description: formData.description.trim(),
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
      isActive: formData.isActive
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <FileText className="w-4 h-4 inline mr-1" />
            Election Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Clock className="w-4 h-4 inline mr-1" />
            Start Date *
          </label>
          <input
            type="datetime-local"
            value={formData.startDate}
            onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Clock className="w-4 h-4 inline mr-1" />
            End Date *
          </label>
          <input
            type="datetime-local"
            value={formData.endDate}
            onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Active Election</span>
          </label>
        </div>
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

export default ElectionManagement;