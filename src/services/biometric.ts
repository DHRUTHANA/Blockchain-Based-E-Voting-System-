import { BiometricCredential } from '../types/voting';

class BiometricService {
  async checkBiometricSupport(): Promise<boolean> {
    return !!(window.PublicKeyCredential && 
             await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
  }

  async registerBiometric(userId: string): Promise<BiometricCredential | null> {
    try {
      if (!await this.checkBiometricSupport()) {
        throw new Error('Biometric authentication is not supported on this device');
      }

      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: new Uint8Array(32),
          rp: {
            name: 'E-Voting System',
            id: window.location.hostname,
          },
          user: {
            id: new TextEncoder().encode(userId),
            name: `voter-${userId}`,
            displayName: `Voter ${userId}`,
          },
          pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            requireResidentKey: false,
          },
          timeout: 60000,
          attestation: 'direct',
        },
      }) as PublicKeyCredential | null;

      if (!credential) return null;

      return {
        id: credential.id,
        rawId: credential.rawId,
        type: credential.type as 'public-key',
        authenticatorData: new ArrayBuffer(0), // Simplified for demo
      };
    } catch (error) {
      console.error('Biometric registration failed:', error);
      return null;
    }
  }

  async authenticateBiometric(credentialId: string): Promise<boolean> {
    try {
      if (!await this.checkBiometricSupport()) {
        return false;
      }

      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge: new Uint8Array(32),
          allowCredentials: [{
            id: new TextEncoder().encode(credentialId),
            type: 'public-key',
          }],
          userVerification: 'required',
          timeout: 60000,
        },
      });

      return !!assertion;
    } catch (error) {
      console.error('Biometric authentication failed:', error);
      return false;
    }
  }

  simulateBiometricAuth(): Promise<boolean> {
    // Fallback simulation for environments without WebAuthn
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(Math.random() > 0.1); // 90% success rate for demo
      }, 2000);
    });
  }
}

export const biometricService = new BiometricService();