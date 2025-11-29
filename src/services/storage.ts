import { Voter, Election, Vote, Candidate } from '../types/voting';

class StorageService {
  private readonly STORAGE_KEYS = {
    VOTERS: 'voting_system_voters',
    ELECTIONS: 'voting_system_elections',
    VOTES: 'voting_system_votes',
    CURRENT_USER: 'voting_system_current_user',
  };

  // Voters
  getVoters(): Voter[] {
    const stored = localStorage.getItem(this.STORAGE_KEYS.VOTERS);
    return stored ? JSON.parse(stored) : [];
  }

  saveVoter(voter: Voter): void {
    const voters = this.getVoters();
    const existingIndex = voters.findIndex(v => v.id === voter.id);
    
    if (existingIndex >= 0) {
      voters[existingIndex] = voter;
    } else {
      voters.push(voter);
    }
    
    localStorage.setItem(this.STORAGE_KEYS.VOTERS, JSON.stringify(voters));
  }

  getVoterByEmail(email: string): Voter | null {
    const voters = this.getVoters();
    return voters.find(v => v.email === email) || null;
  }

  // Elections
  getElections(): Election[] {
    const stored = localStorage.getItem(this.STORAGE_KEYS.ELECTIONS);
    return stored ? JSON.parse(stored) : [];
  }

  saveElection(election: Election): void {
    const elections = this.getElections();
    const existingIndex = elections.findIndex(e => e.id === election.id);
    
    if (existingIndex >= 0) {
      elections[existingIndex] = election;
    } else {
      elections.push(election);
    }
    
    localStorage.setItem(this.STORAGE_KEYS.ELECTIONS, JSON.stringify(elections));
  }

  getActiveElection(): Election | null {
    const elections = this.getElections();
    return elections.find(e => e.isActive) || null;
  }

  // Votes
  getVotes(): Vote[] {
    const stored = localStorage.getItem(this.STORAGE_KEYS.VOTES);
    return stored ? JSON.parse(stored) : [];
  }

  saveVote(vote: Vote): void {
    const votes = this.getVotes();
    votes.push(vote);
    localStorage.setItem(this.STORAGE_KEYS.VOTES, JSON.stringify(votes));
  }

  hasVoted(voterId: string, electionId: string): boolean {
    const votes = this.getVotes();
    const elections = this.getElections();
    const election = elections.find(e => e.id === electionId);
    
    if (!election) return false;
    
    return votes.some(vote => 
      vote.voterId === voterId && 
      election.candidates.some(c => c.id === vote.candidateId)
    );
  }

  // Current User
  getCurrentUser(): Voter | null {
    const stored = localStorage.getItem(this.STORAGE_KEYS.CURRENT_USER);
    return stored ? JSON.parse(stored) : null;
  }

  setCurrentUser(voter: Voter | null): void {
    if (voter) {
      localStorage.setItem(this.STORAGE_KEYS.CURRENT_USER, JSON.stringify(voter));
    } else {
      localStorage.removeItem(this.STORAGE_KEYS.CURRENT_USER);
    }
  }

  // Initialize demo data
  initializeDemoData(): void {
    if (this.getElections().length === 0) {
      const demoElection: Election = {
        id: 'demo-election-2024',
        title: '2024 Presidential Election',
        description: 'Official presidential election for 2024',
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        isActive: true,
        totalVotes: 0,
        candidates: [
          {
            id: 'candidate-1',
            name: 'Alice Johnson',
            party: 'Progressive Party',
            description: 'Focused on education reform and environmental protection',
            votes: 0,
          },
          {
            id: 'candidate-2',
            name: 'Bob Smith',
            party: 'Conservative Alliance',
            description: 'Advocating for economic growth and traditional values',
            votes: 0,
          },
          {
            id: 'candidate-3',
            name: 'Carol Williams',
            party: 'Independent',
            description: 'Cross-party collaboration and healthcare reform',
            votes: 0,
          },
        ],
      };
      
      this.saveElection(demoElection);
    }
  }
}

export const storageService = new StorageService();