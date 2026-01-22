# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-23

### Added
- Initial MVP release
- Video upload and processing
- Automatic speech-to-text transcription using Whisper
- Keyword-based step detection
- Video segmentation into step-based clips
- Multi-language transcript support (English, Hindi, Marathi)
- Automatic translation to Hindi and Marathi
- Editable transcript segments with live updates
- Segment management (add, delete, edit)
- Video thumbnails for each segment
- AI-powered Q&A using LangChain and Groq API
- Full-width responsive UI
- WebVTT subtitle generation
- Synchronized video playback with captions
- Interactive step navigation sidebar

### Features
- Real-time transcript editing
- Add/delete/edit video segments
- Multi-language support with auto-translation
- Vector-based Q&A with semantic search
- Conversation history in chat interface
- Video thumbnail generation
- Step-based video segmentation
- Keyword-based step detection

### Technical
- FastAPI backend
- Vanilla JavaScript frontend
- FFmpeg integration
- FAISS vector store for Q&A
- Sentence Transformers for embeddings
- Deep Translator for multi-language support

## [Unreleased]

### Planned Features
- YouTube video support
- Batch video processing
- Advanced search and filtering
- Video comparison tools
- Exporting captions and transcripts
- Backend API rate limiting
- User authentication
- Database integration
- Advanced analytics

---

For more information, see [README.md](README.md)
