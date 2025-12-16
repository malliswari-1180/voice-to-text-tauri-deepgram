import { createClient } from '@deepgram/sdk';

export class DeepgramTranscriber {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.connection = null;
        this.deepgram = null;
        this.onTranscript = null;
        this.onError = null;
        this.isConnected = false;
        this.audioQueue = [];
    }

    async connect() {
    try {
        console.log('Creating Deepgram client with API key:', this.apiKey.substring(0, 10) + '...');
        this.deepgram = createClient(this.apiKey);

        console.log('Creating live transcription connection...');
        this.connection = this.deepgram.listen.live({
            model: 'nova-2',
            language: 'en-US',
            smart_format: true,
            punctuate: true,
            interim_results: false,
            endpointing: 300,
        });

        return new Promise((resolve, reject) => {
            let resolved = false;

            this.connection.on('open', () => {
                console.log('✓ Deepgram connection opened successfully');
                this.isConnected = true;
                resolved = true;
                
                // Send any queued audio
                while (this.audioQueue.length > 0) {
                    const audioData = this.audioQueue.shift();
                    this.sendNow(audioData);
                }
                
                resolve();
            });

            this.connection.on('Results', (data) => {
                console.log('Deepgram Results received:', data);
                
                const transcript = data.channel?.alternatives[0]?.transcript;
                
                if (transcript && transcript.trim().length > 0) {
                    console.log('✓ Transcript:', transcript);
                    if (this.onTranscript) {
                        this.onTranscript(transcript);
                    }
                } else {
                    console.log('Empty transcript received');
                }
            });

            this.connection.on('error', (error) => {
                console.error('✗ Deepgram error:', error);
                this.isConnected = false;
                if (this.onError) {
                    this.onError(error);
                }
                if (!resolved) {
                    reject(error);
                }
            });

            this.connection.on('warning', (warning) => {
                console.warn('⚠ Deepgram warning:', warning);
            });

            this.connection.on('close', (event) => {
                console.log('✗ Deepgram connection closed:', event);
                this.isConnected = false;
                if (!resolved) {
                    reject(new Error('Connection closed before opening'));
                }
            });

            // Timeout after 10 seconds
            setTimeout(() => {
                if (!resolved) {
                    console.error('✗ Connection timeout after 10 seconds');
                    reject(new Error('Connection timeout - check your API key and internet connection'));
                }
            }, 10000);
        });
    } catch (error) {
        console.error('✗ Error in connect():', error);
        throw new Error('Failed to connect to Deepgram: ' + error.message);
    }
}

    send(audioData) {
        if (!this.isConnected) {
            console.log('Queueing audio data...');
            this.audioQueue.push(audioData);
            return;
        }

        this.sendNow(audioData);
    }

    sendNow(audioData) {
        if (!this.connection) {
            console.error('Connection not established');
            return;
        }

        try {
            audioData.arrayBuffer().then(buffer => {
                if (this.isConnected && this.connection) {
                    this.connection.send(buffer);
                    console.log('Sent audio chunk:', buffer.byteLength, 'bytes');
                }
            }).catch(error => {
                console.error('Error converting audio data:', error);
            });
        } catch (error) {
            console.error('Error sending audio data:', error);
            if (this.onError) {
                this.onError(error);
            }
        }
    }

    async disconnect() {
        if (this.connection && this.isConnected) {
            try {
                // Wait a bit to ensure last audio is processed
                await new Promise(resolve => setTimeout(resolve, 500));
                
                this.connection.finish();
                this.connection = null;
                this.isConnected = false;
                this.audioQueue = [];
                console.log('Deepgram transcriber disconnected');
            } catch (error) {
                console.error('Error disconnecting from Deepgram:', error);
            }
        }
    }
}