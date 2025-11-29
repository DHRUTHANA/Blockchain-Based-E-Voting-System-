import * as faceapi from 'face-api.js';

export interface FaceCredential {
  id: string;
  descriptor: Float32Array;
}

class FaceRecognitionService {
  private modelsLoaded = false;
  private readonly MATCH_THRESHOLD = 0.45;

  async loadModels(): Promise<void> {
    if (this.modelsLoaded) return;

    try {
      const modelPath = '/models';
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(modelPath),
        faceapi.nets.faceLandmark68Net.loadFromUri(modelPath),
        faceapi.nets.faceRecognitionNet.loadFromUri(modelPath),
      ]);
      this.modelsLoaded = true;
      console.log('✅ Face models loaded');
    } catch (error) {
      console.error('❌ Failed to load models', error);
      throw error;
    }
  }

  async checkFaceRecognitionSupport(): Promise<boolean> {
    try {
      await this.loadModels();
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    } catch {
      return false;
    }
  }

  async initCamera(video: HTMLVideoElement): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      video.srcObject = stream;
      await video.play();
      console.log('📸 Camera started');
    } catch (err) {
      console.error('⚠️ Camera access error', err);
      throw new Error('Camera access denied or unavailable');
    }
  }

  async registerFace(userId: string, video: HTMLVideoElement, canvas?: HTMLCanvasElement): Promise<FaceCredential | null> {
    await this.loadModels();
    if (!video.srcObject) await this.initCamera(video);

    await new Promise(resolve => setTimeout(resolve, 2500));

    const detection = await faceapi
      .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.5 }))
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) throw new Error('No face detected. Ensure face is visible.');

    if (canvas) this.drawFace(canvas, video, detection);

    if (this.isFaceAlreadyRegistered(detection.descriptor)) {
      throw new Error('Face already registered for another user');
    }

    const credential: FaceCredential = { id: `face-${userId}`, descriptor: detection.descriptor };
    this.storeFaceDescriptor(credential);
    return credential;
  }

  async authenticateFace(credentialId: string, video: HTMLVideoElement, canvas?: HTMLCanvasElement): Promise<boolean> {
    await this.loadModels();
    const storedDescriptor = this.getStoredFaceDescriptor(credentialId);

    if (!video.srcObject) await this.initCamera(video);
    await new Promise(resolve => setTimeout(resolve, 2500));

    let detection: faceapi.WithFaceDescriptor<faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }>> | null = null;

    try {
      detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.5 }))
        .withFaceLandmarks()
        .withFaceDescriptor();
    } catch {}

    if (canvas && detection) this.drawFace(canvas, video, detection);

    if (!storedDescriptor) return false;

    if (!detection) return false;

    const distance = faceapi.euclideanDistance(detection.descriptor, storedDescriptor);
    return distance < this.MATCH_THRESHOLD;
  }

  private drawFace(
    canvas: HTMLCanvasElement,
    video: HTMLVideoElement,
    detection: faceapi.WithFaceDescriptor<faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }>>
  ) {
    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);
    const resized = faceapi.resizeResults(detection, displaySize);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      faceapi.draw.drawDetections(canvas, resized);
      faceapi.draw.drawFaceLandmarks(canvas, resized);
    }
  }

  private storeFaceDescriptor(credential: FaceCredential): void {
    localStorage.setItem(credential.id, JSON.stringify({ descriptor: Array.from(credential.descriptor) }));
  }

  private getStoredFaceDescriptor(credentialId: string): Float32Array | null {
    const stored = localStorage.getItem(credentialId);
    if (!stored) return null;
    try {
      const data = JSON.parse(stored);
      return new Float32Array(data.descriptor);
    } catch {
      return null;
    }
  }

  private isFaceAlreadyRegistered(descriptor: Float32Array): boolean {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('face-'));
    for (const key of keys) {
      const stored = localStorage.getItem(key);
      if (!stored) continue;
      try {
        const data = JSON.parse(stored);
        const storedDesc = new Float32Array(data.descriptor);
        if (faceapi.euclideanDistance(descriptor, storedDesc) < this.MATCH_THRESHOLD) return true;
      } catch {}
    }
    return false;
  }

  async simulateFaceAuth(): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return true; // always allow simulation for demo
  }
}

export const faceRecognitionService = new FaceRecognitionService();
