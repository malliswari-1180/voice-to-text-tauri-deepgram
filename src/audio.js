export class AudioRecorder {
    constructor() {
        this.mediaRecorder = null;
        this.audioStream = null;
        this.audioContext = null;
        this.onDataAvailable = null;
    }

    async init() {
        try {
            this.audioStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    sampleRate: 16000,
                    channelCount: 1
                }
            });

            console.log('Audio recorder initialized');
        } catch (error) {
            console.error('Error initializing audio recorder:', error);
            throw new Error('Failed to access microphone. Please grant permission.');
        }
    }

    async start() {
        if (!this.audioStream) {
            throw new Error('Audio recorder not initialized');
        }

        const mimeType = this.getSupportedMimeType();
        console.log('Using mime type:', mimeType);
        
        this.mediaRecorder = new MediaRecorder(this.audioStream, {
            mimeType: mimeType
        });

        this.mediaRecorder.addEventListener('dataavailable', (event) => {
            if (event.data.size > 0 && this.onDataAvailable) {
                console.log('Audio data available:', event.data.size, 'bytes');
                this.onDataAvailable(event.data);
            }
        });

        this.mediaRecorder.addEventListener('error', (error) => {
            console.error('MediaRecorder error:', error);
        });

        // Start with smaller chunks (100ms) for better streaming
        this.mediaRecorder.start(100);
        console.log('Recording started');
    }

    async stop() {
        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            return new Promise((resolve) => {
                this.mediaRecorder.addEventListener('stop', () => {
                    console.log('Recording stopped');
                    resolve();
                });
                this.mediaRecorder.stop();
            });
        }
    }

    getSupportedMimeType() {
        const types = [
            'audio/webm;codecs=opus',
            'audio/webm',
            'audio/ogg;codecs=opus'
        ];

        for (const type of types) {
            if (MediaRecorder.isTypeSupported(type)) {
                return type;
            }
        }

        return 'audio/webm';
    }

    cleanup() {
        if (this.audioStream) {
            this.audioStream.getTracks().forEach(track => track.stop());
        }
        if (this.audioContext) {
            this.audioContext.close();
        }
    }
}