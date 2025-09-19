# AI Agent Guidelines for Speech-to-LaTeX Electron App

## Project Overview
This document serves as a comprehensive guide for AI agents working on the Speech-to-LaTeX Electron application. It contains all critical information, constraints, and guidelines that must be maintained throughout the entire project lifecycle.

## Core Project Requirements

### 1. **Technology Stack (IMMUTABLE)**
- **Framework**: Electron + Next.js + TypeScript
- **No Python/uv**: This is a pure Node.js/JavaScript project
- **No Backend**: All processing happens in Electron main process
- **Package Manager**: npm only (no yarn, pnpm, etc.)

### 2. **API Configuration (CRITICAL)**
- **Speech-to-Text**: GPT-4o model (NOT Whisper)
- **Text-to-LaTeX**: Gemini 1.5 Flash via OpenAI-compatible endpoint
- **Base URL**: `https://generativelanguage.googleapis.com/v1beta/openai/`
- **Cost Optimization**: Use cheapest models for hackathon prototype

### 3. **Environment Variables (SECURITY)**
- **File**: `.env.dev` (NOT `.env`)
- **Variables**:
  - `OPENAI_API_KEY` - For GPT-4o transcription
  - `GOOGLE_AI_API_KEY` - For Gemini LaTeX generation
- **Security**: Always add to .gitignore, never commit API keys

## Design Philosophy (MANDATORY)

### 1. **User Experience Principles**
- **Simplicity First**: One-button operation (hold to record, release to process)
- **Immediate Feedback**: Visual indicators for all states
- **Error Recovery**: Graceful handling of all failures
- **Performance**: Sub-3 second processing time
- **Accessibility**: Keyboard shortcuts, screen reader support

### 2. **Technical Architecture**
- **Modular Design**: Separate UI, audio, API, and state management
- **Error Boundaries**: Prevent app crashes
- **Type Safety**: Full TypeScript implementation
- **Security First**: No hardcoded secrets
- **Cross-Platform**: Windows, macOS, Linux support

### 3. **Code Quality Standards**
- **Clean Code**: Self-documenting function names
- **Single Responsibility**: One purpose per function/component
- **DRY Principle**: Reusable hooks and utilities
- **Testability**: Pure functions, dependency injection
- **Performance**: Lazy loading, memoization

## File Structure (CONSISTENT)

```
speech-to-latex-app/
├── package.json
├── .env.dev                    # Environment variables
├── .gitignore                  # Comprehensive exclusions
├── tsconfig.json              # TypeScript configuration
├── next.config.js             # Next.js configuration
├── electron/
│   ├── main.ts                # Electron main process
│   └── preload.ts             # Preload script
├── src/
│   ├── pages/
│   │   └── index.tsx          # Main app page
│   ├── components/
│   │   ├── RecordButton.tsx   # Press-and-hold record button
│   │   ├── LaTeXEditor.tsx    # Monaco editor component
│   │   ├── StatusIndicator.tsx # Recording/processing status
│   │   └── ErrorBoundary.tsx  # Error handling
│   ├── hooks/
│   │   ├── useAudioRecording.ts # Audio recording logic
│   │   └── useOpenAI.ts       # API integration
│   ├── styles/
│   │   └── globals.css        # Global styles with black/green theme
│   └── utils/
│       ├── audioUtils.ts      # Audio processing utilities
│       └── latexUtils.ts      # LaTeX formatting helpers
├── public/                    # Static assets
└── dist/                     # Built application
```

## Color Scheme (VISUAL IDENTITY)

### CSS Variables
```css
:root {
  --primary-black: #000000;
  --primary-green: #00ff00;
  --gradient-green: linear-gradient(135deg, #00ff00, #00cc00);
  --accent-green: #00ff88;
  --text-white: #ffffff;
  --text-gray: #cccccc;
  --border-green: #00ff00;
  --error-red: #ff4444;
  --warning-yellow: #ffaa00;
}
```

### Design Rules
- **Background**: Always black (#000000)
- **Primary Elements**: Green gradients (#00ff00 to #00cc00)
- **Text**: White (#ffffff) with gray (#cccccc) for secondary
- **Borders**: Green (#00ff00)
- **Errors**: Red (#ff4444)
- **Warnings**: Yellow (#ffaa00)

## API Integration Rules (CRITICAL)

### 1. **OpenAI Configuration**
```typescript
// For GPT-4o transcription
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// For Gemini LaTeX generation
const geminiClient = new OpenAI({
  apiKey: process.env.GOOGLE_AI_API_KEY,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/'
});
```

### 2. **API Call Patterns**
- **Transcription**: Use `openai.audio.transcriptions.create()`
- **LaTeX Generation**: Use `geminiClient.chat.completions.create()`
- **Error Handling**: Always wrap in try-catch with meaningful messages
- **Cleanup**: Always clean up temporary files

### 3. **Cost Management**
- **GPT-4o**: ~$0.006 per minute of audio
- **Gemini 1.5 Flash**: ~$0.00075 per 1K tokens
- **Total per use**: ~$0.006375 (less than 1 cent)

## Audio Processing Rules (TECHNICAL)

### 1. **Audio Configuration**
```typescript
const audioConfig = {
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    sampleRate: 44100,
    channelCount: 1,
  }
};
```

### 2. **Format Requirements**
- **Recording**: WebM with Opus codec
- **API**: Convert to ArrayBuffer for transmission
- **Cleanup**: Always stop tracks and clean up streams

### 3. **Memory Management**
- **Streams**: Clean up after each recording
- **Chunks**: Clear audio chunks array
- **Files**: Delete temporary files immediately

## Error Handling Standards (RELIABILITY)

### 1. **Error Types**
- **Microphone Access**: "Microphone access denied"
- **API Failures**: "Transcription failed" / "LaTeX generation failed"
- **Network Issues**: "Connection error, please try again"
- **Processing Errors**: "Processing failed: [specific error]"

### 2. **Error Boundary Implementation**
- **React Error Boundaries**: Catch component errors
- **API Error Handling**: Graceful degradation
- **User Feedback**: Clear, actionable error messages
- **Recovery**: Retry mechanisms where appropriate

### 3. **Logging Standards**
- **Console Errors**: Always log with context
- **User Errors**: Show friendly messages
- **Debug Info**: Include relevant data for troubleshooting

## Performance Requirements (OPTIMIZATION)

### 1. **Timing Targets**
- **Recording Start**: < 100ms
- **Processing Time**: < 3 seconds total
- **UI Response**: < 16ms (60fps)
- **Memory Usage**: < 100MB baseline

### 2. **Optimization Techniques**
- **Lazy Loading**: Load Monaco Editor only when needed
- **Memoization**: Use React.memo and useMemo
- **Debouncing**: Prevent multiple simultaneous API calls
- **Cleanup**: Always clean up resources

### 3. **Monitoring**
- **Performance**: Track processing times
- **Memory**: Monitor for leaks
- **API Usage**: Track token consumption
- **Errors**: Log and track error rates

## Security Guidelines (CRITICAL)

### 1. **API Key Management**
- **Environment Variables**: Never hardcode keys
- **File Security**: Use `.env.dev` and add to `.gitignore`
- **Validation**: Check for keys before API calls
- **Error Handling**: Don't expose keys in error messages

### 2. **Data Handling**
- **Audio Data**: Process locally, send only to APIs
- **Temporary Files**: Delete immediately after use
- **User Data**: Don't store sensitive information
- **Network**: Use HTTPS for all API calls

### 3. **Electron Security**
- **Context Isolation**: Always enabled
- **Node Integration**: Disabled in renderer
- **Preload Script**: Use contextBridge for safe IPC
- **CSP Headers**: Implement Content Security Policy

## Testing Requirements (QUALITY)

### 1. **Unit Testing**
- **Hooks**: Test useAudioRecording and useOpenAI
- **Components**: Test RecordButton, LaTeXEditor, StatusIndicator
- **Utils**: Test audio and LaTeX utility functions
- **Coverage**: Aim for 80%+ coverage

### 2. **Integration Testing**
- **API Integration**: Test transcription and LaTeX generation
- **Audio Flow**: Test complete recording to LaTeX pipeline
- **Error Scenarios**: Test failure cases
- **Cross-Platform**: Test on Windows, macOS, Linux

### 3. **User Testing**
- **Usability**: Test with real users
- **Accessibility**: Test with screen readers
- **Performance**: Test on different hardware
- **Edge Cases**: Test with various audio qualities

## Build and Deployment (DEPLOYMENT)

### 1. **Build Configuration**
```json
{
  "scripts": {
    "dev": "concurrently \"next dev\" \"wait-on http://localhost:3000 && electron .\"",
    "build": "next build",
    "build:electron": "next build && electron-builder",
    "dist": "npm run build && electron-builder --publish=never",
    "start": "electron .",
    "type-check": "tsc --noEmit"
  }
}
```

### 2. **Platform Support**
- **Windows**: NSIS installer
- **macOS**: DMG package
- **Linux**: AppImage format
- **Code Signing**: Required for distribution

### 3. **Environment Setup**
- **Development**: Use `.env.dev`
- **Production**: Use environment variables
- **CI/CD**: Automated testing and building
- **Documentation**: Keep README updated

## Code Style Guidelines (CONSISTENCY)

### 1. **TypeScript Standards**
- **Strict Mode**: Always enabled
- **Type Definitions**: Define interfaces for all props
- **Null Safety**: Handle null/undefined cases
- **Imports**: Use absolute imports with @/ alias

### 2. **React Patterns**
- **Functional Components**: Use function components
- **Hooks**: Use custom hooks for logic
- **Props**: Define clear interfaces
- **State**: Use useState and useCallback appropriately

### 3. **File Naming**
- **Components**: PascalCase (RecordButton.tsx)
- **Hooks**: camelCase with use prefix (useAudioRecording.ts)
- **Utils**: camelCase (audioUtils.ts)
- **Styles**: kebab-case (globals.css)

## Documentation Requirements (MAINTAINABILITY)

### 1. **Code Documentation**
- **Functions**: JSDoc comments for complex functions
- **Components**: Props documentation
- **Hooks**: Usage examples
- **API**: Endpoint documentation

### 2. **User Documentation**
- **README**: Setup and usage instructions
- **API Keys**: How to obtain and configure
- **Troubleshooting**: Common issues and solutions
- **Changelog**: Track changes and updates

### 3. **Technical Documentation**
- **Architecture**: System design overview
- **API Integration**: How APIs are used
- **Error Handling**: Error scenarios and responses
- **Performance**: Optimization strategies

## Common Pitfalls to Avoid (WARNINGS)

### 1. **API Integration**
- ❌ Don't use wrong base URLs
- ❌ Don't hardcode API keys
- ❌ Don't forget error handling
- ❌ Don't skip cleanup

### 2. **Audio Processing**
- ❌ Don't forget to stop audio tracks
- ❌ Don't skip permission handling
- ❌ Don't ignore memory leaks
- ❌ Don't use wrong audio formats

### 3. **Electron Development**
- ❌ Don't disable context isolation
- ❌ Don't enable node integration in renderer
- ❌ Don't forget preload script security
- ❌ Don't skip cross-platform testing

### 4. **React Development**
- ❌ Don't forget error boundaries
- ❌ Don't skip memoization
- ❌ Don't ignore accessibility
- ❌ Don't skip cleanup in useEffect

## Success Metrics (VALIDATION)

### 1. **Functional Requirements**
- ✅ One-button recording works
- ✅ Audio transcription is accurate
- ✅ LaTeX generation is correct
- ✅ Syntax highlighting works
- ✅ Error handling is graceful

### 2. **Performance Requirements**
- ✅ Processing time < 3 seconds
- ✅ Memory usage < 100MB
- ✅ UI is responsive (60fps)
- ✅ No memory leaks

### 3. **Quality Requirements**
- ✅ TypeScript compilation passes
- ✅ No console errors
- ✅ Cross-platform compatibility
- ✅ Accessibility compliance

## Emergency Procedures (TROUBLESHOOTING)

### 1. **API Failures**
- Check API keys in `.env.dev`
- Verify network connectivity
- Check API rate limits
- Implement retry logic

### 2. **Audio Issues**
- Check microphone permissions
- Verify audio device selection
- Test with different audio qualities
- Check browser compatibility

### 3. **Build Issues**
- Clear node_modules and reinstall
- Check TypeScript configuration
- Verify Electron version compatibility
- Check platform-specific requirements

### 4. **Performance Issues**
- Profile memory usage
- Check for memory leaks
- Optimize API calls
- Review component re-renders

## Final Checklist (COMPLETION)

Before considering the project complete, ensure:

- [ ] All API integrations work correctly
- [ ] Audio recording is reliable across platforms
- [ ] Error handling covers all scenarios
- [ ] UI is responsive and accessible
- [ ] Code follows all style guidelines
- [ ] Documentation is complete and accurate
- [ ] Build process works on all platforms
- [ ] Performance meets all requirements
- [ ] Security best practices are followed
- [ ] Testing covers all critical paths

---

**Remember**: This is a hackathon prototype, so focus on core functionality first, then polish. The goal is to demonstrate the concept effectively while maintaining code quality and user experience standards.
