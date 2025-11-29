import { Block, Vote } from '../types/voting';
import CryptoJS from 'crypto-js';

class VotingBlockchain {
  private chain: Block[] = [];
  private difficulty = 2;

  constructor() {
    this.chain = [this.createGenesisBlock()];
  }

  createGenesisBlock(): Block {
    return {
      index: 0,
      timestamp: new Date(),
      votes: [],
      previousHash: '0',
      hash: this.calculateHash(0, new Date(), [], '0', 0),
      nonce: 0
    };
  }

  getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  calculateHash(index: number, timestamp: Date, votes: Vote[], previousHash: string, nonce: number): string {
    return CryptoJS.SHA256(
      index + timestamp.toISOString() + JSON.stringify(votes) + previousHash + nonce
    ).toString();
  }

  mineBlock(block: Block): Block {
    const target = Array(this.difficulty + 1).join('0');
    
    while (block.hash.substring(0, this.difficulty) !== target) {
      block.nonce++;
      block.hash = this.calculateHash(
        block.index,
        block.timestamp,
        block.votes,
        block.previousHash,
        block.nonce
      );
    }

    return block;
  }

  addVote(vote: Vote): boolean {
    try {
      const latestBlock = this.getLatestBlock();
      
      // Create new block with the vote
      const newBlock: Block = {
        index: latestBlock.index + 1,
        timestamp: new Date(),
        votes: [vote],
        previousHash: latestBlock.hash,
        hash: '',
        nonce: 0
      };

      // Mine the block
      const minedBlock = this.mineBlock(newBlock);
      this.chain.push(minedBlock);
      
      return true;
    } catch (error) {
      console.error('Error adding vote to blockchain:', error);
      return false;
    }
  }

  isChainValid(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== this.calculateHash(
        currentBlock.index,
        currentBlock.timestamp,
        currentBlock.votes,
        currentBlock.previousHash,
        currentBlock.nonce
      )) {
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }

    return true;
  }

  getAllVotes(): Vote[] {
    const votes: Vote[] = [];
    this.chain.forEach(block => {
      votes.push(...block.votes);
    });
    return votes;
  }

  getVoteCount(candidateId: string): number {
    return this.getAllVotes().filter(vote => vote.candidateId === candidateId).length;
  }

  getChain(): Block[] {
    return [...this.chain];
  }
}

export const votingBlockchain = new VotingBlockchain();