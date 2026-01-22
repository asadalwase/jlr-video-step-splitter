# Keyword-Based Instructional Video Step Splitter

A web application that processes instructional videos to automatically detect steps based on spoken keywords, create video segments, generate multilingual transcripts, and provide AI-powered Q&A about the content.

## ✨ Features

- 📹 **Upload & Process** - Upload local video files for automatic processing
- 🎯 **Smart Step Detection** - Automatically identifies steps from spoken keywords
- 🎬 **Video Segmentation** - Creates individual segments for each detected step
- 📝 **Multi-language Transcripts** - Generates transcripts in English, Hindi, and Marathi
- 🗣️ **AI-Powered Q&A** - Ask questions about the video content
- ✏️ **Editable Transcripts** - Edit transcripts and manage segments directly in the UI
- 🖼️ **Video Thumbnails** - Visual preview thumbnails for each segment
- 🌐 **Responsive Design** - Works on desktop and mobile devices
- 📊 **Real-time Processing** - Live progress updates

## 🛠️ Technology Stack

- **Backend**: Python + FastAPI
- **Speech-to-Text**: OpenAI Whisper (local model)
- **Video Processing**: FFmpeg
- **AI Q&A**: LangChain + Groq API
- **Embeddings**: Sentence Transformers
- **Vector Store**: FAISS
- **Translation**: Google Translate API
- **Frontend**: HTML5, CSS3, Vanilla JavaScript

## 📋 Prerequisites

- Python 3.8 or higher
- FFmpeg installed and in system PATH
- 2GB+ free disk space (for Whisper model)
- Internet connection (for Groq API and translations)

## 🚀 Quick Start

### 1. Install System Dependencies

**Windows:**
```bash
winget install ffmpeg
```

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt-get install ffmpeg
```

### 2. Setup Python Environment

```bash
# Clone the repository
git clone <repository-url>
cd JLR

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt
```

### 3. Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and add your Groq API key
# Get it from: https://console.groq.com
GROQ_API_KEY=your_api_key_here
```

### 4. Run the Application

```bash
# From the project root directory
cd backend
python main.py
```

The application will start on `http://localhost:8005`

## 📖 Usage

### Processing a Video

1. Open your browser and navigate to `http://localhost:8005/static/`
2. Click **"Choose File"** and select a video (MP4, AVI, MOV, MKV supported)
3. Click **"Process Video"** and wait for processing to complete
4. Once done, you'll see:
   - The video player at the top
   - Navigation steps on the left sidebar
   - Full transcript tab
   - Video segments with 4 columns (Video, English, हिंदी, मराठी)

### Editing Segments

In the **Video Segments** section, each row has an **Actions** column with buttons:
- **✎ Edit** - Edit transcript text in all 3 languages
- **🗑 Delete** - Remove a segment
- **+ Before** - Insert a new segment before this one
- **+ After** - Insert a new segment after this one

Changes are reflected immediately in the UI.

### Asking Questions

Use the **"Ask Questions About the Transcript"** section to:
- Ask natural language questions about the video content
- Get AI-powered answers based on the transcript
- View conversation history

## 🎯 How It Works

### Step Detection

The system identifies steps using these keywords:
- Step numbers: "step one", "step two", "step 3", etc.
- Sequential words: "next step", "after that", "now we will", "finally"
- Ordinal numbers: "first", "second", "third", "then", "lastly"

### Video Processing Pipeline

1. **Audio Extraction** - FFmpeg extracts audio from video
2. **Transcription** - Whisper converts audio to text
3. **Step Detection** - Keywords identify step boundaries with timestamps
4. **Segmentation** - FFmpeg creates video cuts at detected points
5. **Thumbnails** - Generates preview images for each segment
6. **Subtitles** - Creates WebVTT caption files

### Q&A System

- Uses full transcript as knowledge base
- Splits text into semantic chunks
- Creates embeddings using Sentence Transformers
- Stores vectors in FAISS database
- Retrieves relevant context for each question
- Answers using Groq's Mixtral model

## 🌍 Multi-Language Support

The application supports:
- **English** - Default interface and transcripts
- **हिंदी (Hindi)** - Automatic translation of transcripts
- **मराठी (Marathi)** - Automatic translation of transcripts

All translations are done automatically and can be edited manually.

## 🔧 API Endpoints

### Video Processing
```
POST /process-video
- Accepts: video file (multipart/form-data)
- Returns: { steps, transcript, segments_info }
```

### Q&A
```
POST /ask-question
- Body: { question: string, language: string }
- Returns: { answer: string }
```

### Translation
```
POST /translate
- Body: { text: string, target_language: string }
- Returns: { translated_text: string }
```

## 📁 Project Structure

```
JLR/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── qa_chatbot.py        # Q&A system logic
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── index.html           # Main UI
│   ├── script.js            # Client-side logic
│   ├── style.css            # Styling
│   └── uploads/             # Processed video storage
├── .env.example             # Environment variables template
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

## 🔐 Security Notes

- **API Keys**: Keep your GROQ_API_KEY in `.env` file (not committed to git)
- **Uploads**: Video files are stored locally in `frontend/uploads/`
- **No Cloud Data**: All processing happens locally except translation APIs
- **Environment Variables**: Never commit `.env` files with real keys

## ⚙️ System Requirements

### Minimum
- CPU: 2 cores @ 2GHz
- RAM: 4GB
- Storage: 3GB free space

### Recommended
- CPU: 4 cores @ 2.5GHz+
- RAM: 8GB
- Storage: 5GB free space
- GPU: CUDA-capable for faster Whisper processing

## 🚨 Troubleshooting

### FFmpeg not found
```bash
# Verify FFmpeg installation
ffmpeg -version

# Add to PATH if needed (Windows)
setx PATH "%PATH%;C:\path\to\ffmpeg\bin"
```

### Whisper slow processing
- First run downloads the model (~500MB)
- Subsequent runs use cached model
- Consider using smaller model: `WHISPER_MODEL=tiny` or `base`

### Q&A not working
- Verify GROQ_API_KEY is set in `.env`
- Check internet connection
- Test API key validity at https://console.groq.com

### Translation errors
- Ensure internet connection
- Check Google Translate API access
- Supported languages: English, Hindi, Marathi

## 📝 License

This project is provided as-is for educational and demonstration purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or issues.

## 📧 Support

For issues or questions, please open a GitHub issue or contact the maintainers.

---

**Happy Video Processing! 🎥**