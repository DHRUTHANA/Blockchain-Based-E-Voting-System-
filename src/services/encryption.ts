import CryptoJS from 'crypto-js';

class EncryptionService {
  private secretKey = 'voting-system-secret-key-2024';

  encryptVote(voteData: any): string {
    return CryptoJS.AES.encrypt(JSON.stringify(voteData), this.secretKey).toString();
  }

  decryptVote(encryptedVote: string): any {
    const bytes = CryptoJS.AES.decrypt(encryptedVote, this.secretKey);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }

  generateVoteSignature(vote: any): string {
    return CryptoJS.SHA256(JSON.stringify(vote) + this.secretKey).toString();
  }

  verifySignature(vote: any, signature: string): boolean {
    const expectedSignature = this.generateVoteSignature(vote);
    return expectedSignature === signature;
  }

  generateHash(data: string): string {
    return CryptoJS.SHA256(data).toString();
  }
}

export const encryptionService = new EncryptionService();