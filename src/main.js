import { invoke } from '@tauri-apps/api/core';
import { AudioRecorder } from './audio.js';
import { DeepgramTranscriber } from './deepgram.js';

class VoiceToTextApp {
    constructor() {
        this.recorder = null;
        this.transcriber = null;
        this.isRecording = false;
        this.transcriptionText = '';
        
        this.elements = {
            recordBtn: document.getElementById('recordBtn'),
            copyBtn: document.getElementById('copyBtn'),
            clearBtn: document.getElementById('clearBtn'),
            settingsBtn: document.getElementById('settingsBtn'),
            settingsPanel: document.getElementById('settingsPanel'),
            apiKeyInput: document.getElementById('apiKey'),
            saveApiKeyBtn: document.getElementById('saveApiKey'),
            transcription: document.getElementById('transcription'),
            status: document.getElementById('status'),
            statusText: document.getElementById('statusText')
        };

        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.loadApiKey();
        this.updateStatus('Ready', 'ready');
    }

    setupEventListeners() {
        this.elements.recordBtn.addEventListener('mousedown', () => this.startRecording());
        this.elements.recordBtn.addEventListener('mouseup', () => this.stopRecording());
        this.elements.recordBtn.addEventListener('mouseleave', () => {
            if (this.isRecording) this.stopRecording();
        });

        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !e.repeat && document.activeElement.tagName !== 'INPUT') {
                e.preventDefault();
                this.startRecording();
            }
        });

        document.addEventListener('keyup', (e) => {
            if (e.code === 'Space' && document.activeElement.tagName !== 'INPUT') {
                e.preventDefault();
                this.stopRecording();
            }
        });

        this.elements.copyBtn.addEventListener('click', () => this.copyText());
        this.elements.clearBtn.addEventListener('click', () => this.clearText());
        this.elements.settingsBtn.addEventListener('click', () => this.toggleSettings());
        this.elements.saveApiKeyBtn.addEventListener('click', () => this.saveApiKey());
    }

    async loadApiKey() {
        try {
            const apiKey = await invoke('get_api_key');
            if (apiKey) {
                this.elements.apiKeyInput.value = apiKey;
                this.transcriber = new DeepgramTranscriber(apiKey);
            }
        } catch (error) {
            console.log('No API key found');
        }
    }

    async saveApiKey() {
        const apiKey = this.elements.apiKeyInput.value.trim();
        if (!apiKey) {
            alert('Please enter an API key');
            return;
        }

        try {
            await invoke('save_api_key', { apiKey });
            this.transcriber = new DeepgramTranscriber(apiKey);
            this.updateStatus('API key saved', 'ready');
            setTimeout(() => this.toggleSettings(), 1000);
        } catch (error) {
            this.updateStatus('Error saving API key', 'error');
            console.error('Error saving API key:', error);
        }
    }

    toggleSettings() {
        const panel = this.elements.settingsPanel;
        panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    }

    async startRecording() {
    if (this.isRecording) return;

    if (!this.transcriber) {
        alert('Please set your Deepgram API key in settings first');
        this.toggleSettings();
        return;
    }

    try {
        this.isRecording = true;
        this.elements.recordBtn.classList.add('recording');
        this.updateStatus('Connecting...', 'recording');

        // Initialize recorder if needed
        if (!this.recorder) {
            this.recorder = new AudioRecorder();
            await this.recorder.init();
        }

        // Connect to Deepgram FIRST and wait for it
        this.updateStatus('Connecting to Deepgram...', 'recording');
        console.log('Attempting to connect to Deepgram...');
        
        try {
            await this.transcriber.connect();
            console.log('Connected to Deepgram successfully!');
        } catch (connectError) {
            console.error('Failed to connect to Deepgram:', connectError);
            alert('Failed to connect to Deepgram. Please check your API key and internet connection.');
            this.isRecording = false;
            this.elements.recordBtn.classList.remove('recording');
            this.updateStatus('Connection failed', 'error');
            return;
        }

        this.updateStatus('Recording...', 'recording');

        // Start recording AFTER connection is established
        await this.recorder.start();

        // Stream audio to Deepgram
        this.recorder.onDataAvailable = (audioData) => {
            this.transcriber.send(audioData);
        };

        // Handle transcription results
        this.transcriber.onTranscript = (transcript) => {
            this.addTranscription(transcript);
        };

        this.transcriber.onError = (error) => {
            console.error('Transcription error:', error);
            this.updateStatus('Transcription error', 'error');
        };

    } catch (error) {
        console.error('Error starting recording:', error);
        this.updateStatus('Error: ' + error.message, 'error');
        alert('Error: ' + error.message);
        this.isRecording = false;
        this.elements.recordBtn.classList.remove('recording');
    }
}

   async stopRecording() {
    if (!this.isRecording) return;

    try {
        this.isRecording = false;
        this.elements.recordBtn.classList.remove('recording');
        this.updateStatus('Processing...', 'ready');

        if (this.recorder) {
            await this.recorder.stop();
        }

        // Wait 2 seconds before disconnecting to ensure Deepgram processes everything
        await new Promise(resolve => setTimeout(resolve, 2000));

        if (this.transcriber) {
            await this.transcriber.disconnect();
        }

        this.updateStatus('Ready', 'ready');
    } catch (error) {
        console.error('Error stopping recording:', error);
        this.updateStatus('Error stopping recording', 'error');
    }
}

    addTranscription(text) {
        if (!text) return;

        const placeholder = this.elements.transcription.querySelector('.placeholder');
        if (placeholder) {
            placeholder.remove();
        }

        this.transcriptionText += (this.transcriptionText ? ' ' : '') + text;
        
        const p = document.createElement('p');
        p.textContent = this.transcriptionText;
        this.elements.transcription.innerHTML = '';
        this.elements.transcription.appendChild(p);

        this.elements.copyBtn.disabled = false;
    }

    async copyText() {
        if (!this.transcriptionText) return;

        try {
            await navigator.clipboard.writeText(this.transcriptionText);
            this.updateStatus('Copied to clipboard!', 'ready');
            setTimeout(() => this.updateStatus('Ready', 'ready'), 2000);
        } catch (error) {
            console.error('Error copying text:', error);
            this.updateStatus('Error copying text', 'error');
        }
    }

    clearText() {
        this.transcriptionText = '';
        this.elements.transcription.innerHTML = '<p class="placeholder">Your transcribed text will appear here...</p>';
        this.elements.copyBtn.disabled = true;
        this.updateStatus('Cleared', 'ready');
        setTimeout(() => this.updateStatus('Ready', 'ready'), 2000);
    }

    updateStatus(text, state) {
        this.elements.statusText.textContent = text;
        this.elements.status.className = `status-indicator ${state}`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new VoiceToTextApp();
});