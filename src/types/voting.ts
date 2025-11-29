export interface Voter {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  biometricId?: string;
  isVerified: boolean;
  hasVoted: boolean;
  registrationDate: Date;
}

export interface Election {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  candidates: Candidate[];
  totalVotes: number;
}

export interface Candidate {
  id: string;
  name: string;
  party: string;
  description: string;
  votes: number;
  imageUrl?: string;
}

export interface Vote {
  id: string;
  voterId: string;
  candidateId: string;
  timestamp: Date;
  blockHash: string;
  previousHash: string;
  signature: string;
}

export interface Block {
  index: number;
  timestamp: Date;
  votes: Vote[];
  previousHash: string;
  hash: string;
  nonce: number;
}

export interface BiometricCredential {
  id: string;
  rawId: ArrayBuffer;
  type: 'public-key';
  authenticatorData: ArrayBuffer;
}