# Voice-to-Text Desktop App

A cross-platform desktop application for real-time voice transcription using Tauri and Deepgram API.

## Features

- 🎤 Push-to-talk voice recording (Space bar or mouse)
- ⚡ Real-time speech-to-text transcription
- 📋 Copy transcribed text to clipboard
- 🔒 Secure API key storage
- 🖥️ Cross-platform (Windows, macOS, Linux)
- 🎨 Clean, intuitive UI

## Architectural Decisions

- **Tauri for Desktop**: Chosen for its small bundle size, better performance, and native OS    integration compared to Electron.
- **Rust Backend**: Used for secure handling of API keys and system-level operations.
- **Web Audio API**: Enables low-latency microphone access and real-time audio capture.
- **Deepgram Streaming API**: Selected for accurate, low-latency real-time speech-to-text via WebSockets.
- **Modular Frontend Design**: Audio capture, transcription, and UI logic are separated for maintainability and scalability.


### Frontend (Vanilla JavaScript + Vite)
- `main.js` - Application orchestration and UI management
- `audio.js` - Microphone access and audio capture using Web Audio API
- `deepgram.js` - Deepgram API integration for transcription

### Backend (Rust + Tauri)
- `main.rs` - API key storage and system integration
- Secure local storage for API credentials

## Prerequisites
- Node.js 18+ and npm
- Rust 1.70+
- Platform-specific dependencies (see installation guide)

## Installation

### 1. Install Rust

macOS/Linux:
\`\`\`bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env
\`\`\`

Windows: Download from https://rustup.rs/

### 2. Install System Dependencies

**Ubuntu/Debian:**
\`\`\`bash
sudo apt update
sudo apt install libwebkit2gtk-4.0-dev build-essential curl wget file libssl-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-devel
\`\`\`

**macOS:**
\`\`\`bash
xcode-select --install
\`\`\`

**Windows:** No additional dependencies needed

### 3. Clone and Setup

\`\`\`bash
git clone 
cd voice-to-text-app
npm install
\`\`\`

### 4. Get Deepgram API Key

1. Sign up at https://console.deepgram.com
2. Create a new project
3. Generate an API key
4. Save it in the app settings

## Development

\`\`\`bash
# Run in development mode
npm run tauri:dev
\`\`\`

## Build

\`\`\`bash
# Build for production
npm run tauri:build
\`\`\`

Built applications will be in `src-tauri/target/release/bundle/`

## Usage

1. Launch the application
2. Click the settings gear icon (⚙️)
3. Enter your Deepgram API key and save
4. Press and hold the Space bar or click the microphone button
5. Speak clearly into your microphone
6. Release to stop recording
7. View transcribed text in the text area
8. Click "Copy" to copy text to clipboard

## Technical Decisions

### Why Tauri?
- Smaller bundle size (~10MB vs 100MB+ for Electron)
- Better performance using native webviews
- Rust backend provides security and speed
- Cross-platform with single codebase

### Why Deepgram?
- Industry-leading accuracy
- Low latency streaming transcription
- WebSocket support for real-time processing
- Excellent documentation and SDK

### Architecture Choices
- **Separation of Concerns**: Audio capture, transcription, and UI are isolated modules
- **Event-Driven**: Uses callbacks for async audio and transcription events
- **Secure Storage**: API keys stored in OS-appropriate config directories
- **Streaming**: Real-time audio streaming for immediate transcription feedback

## Known Limitations

- Requires internet connection for transcription
- Audio quality depends on microphone hardware
- Deepgram API has usage limits based on plan
- Browser audio APIs may have platform-specific quirks

## Troubleshooting

### Microphone not working
- Check browser/system permissions
- Ensure no other app is using the microphone
- Try a different browser

### Transcription errors
- Verify API key is correct
- Check internet connection
- Ensure Deepgram account has credits

### Build errors
- Verify all dependencies are installed
- Check Rust and Node.js versions
- Clear node_modules and reinstall

## Future Enhancements

- [ ] Multiple language support
- [ ] Custom hotkey configuration
- [ ] Export transcripts to file
- [ ] Audio playback
- [ ] Offline transcription model
- [ ] Custom vocabulary/domain models

## Credits

Built with:
- [Tauri](https://tauri.app/)
- [Deepgram](https://deepgram.com/)
- [Vite](https://vitejs.dev/)
\`\`\`

## 🚀 Quick Start Commands

```bash
# Complete setup from scratch
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env

mkdir voice-to-text-app && cd voice-to-text-app
npm init -y
npm install --save-dev @tauri-apps/cli@latest vite
npm install @tauri-apps/api @deepgram/sdk

# Create all the files above, then:
npx tauri init

# Run development
npm run tauri:dev

# Build for production
npm run tauri:build
```

## 📦 Build Output Locations

- **Windows**: `src-tauri/target/release/bundle/msi/`
- **macOS**: `src-tauri/target/release/bundle/dmg/`
- **Linux**: `src-tauri/target/release/bundle/deb/` or `AppImage/`


## ⚠️ Important Notes

- Get API key from: https://console.deepgram.com
- Free tier: 45,000 minutes of transcription
- Internet required for transcription
- Microphone permissions required