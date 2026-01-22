# Project Setup Guide

This guide will help you set up the JLR Video Step Splitter project on your machine.

## Prerequisites

- **Python 3.8+** - Download from [python.org](https://www.python.org/downloads/)
- **Git** - Download from [git-scm.com](https://git-scm.com/)
- **FFmpeg** - See installation instructions below
- **Text Editor or IDE** - VS Code, PyCharm, etc.

## Step 1: Install System Dependencies

### FFmpeg Installation

FFmpeg is required for video processing. Choose the appropriate method for your OS:

#### Windows
```powershell
# Using WinGet (Windows 10/11)
winget install ffmpeg

# Or download from: https://ffmpeg.org/download.html
# And add to PATH manually
```

#### macOS
```bash
# Using Homebrew
brew install ffmpeg

# Or using MacPorts
sudo port install ffmpeg
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install ffmpeg
```

#### Linux (Fedora/RHEL)
```bash
sudo dnf install ffmpeg
```

**Verify FFmpeg installation:**
```bash
ffmpeg -version
```

## Step 2: Clone the Repository

```bash
git clone https://github.com/yourusername/JLR.git
cd JLR
```

## Step 3: Create Python Virtual Environment

### Windows
```powershell
python -m venv venv
venv\Scripts\activate
```

### macOS/Linux
```bash
python3 -m venv venv
source venv/bin/activate
```

## Step 4: Install Python Dependencies

```bash
# Upgrade pip to latest version
pip install --upgrade pip

# Install all required packages
pip install -r backend/requirements.txt
```

**Installation may take 5-10 minutes** (especially first time Whisper model download)

## Step 5: Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your text editor and add:
# GROQ_API_KEY=your_actual_api_key_here
```

### Getting Groq API Key

1. Visit [console.groq.com](https://console.groq.com)
2. Create a free account
3. Navigate to API Keys section
4. Generate a new API key
5. Copy and paste it into your `.env` file

**Important**: Never commit `.env` file with real keys to GitHub!

## Step 6: Verify Installation

```bash
# Test Python packages
python -c "import fastapi; import whisper; print('✓ Packages imported successfully')"

# Test FFmpeg
ffmpeg -version | head -1

# Test Groq API (optional)
python -c "import os; print(f'GROQ_API_KEY is set: {bool(os.getenv(\"GROQ_API_KEY\"))}')"
```

## Step 7: Run the Application

### Terminal 1 - Start Backend Server
```bash
cd backend
python main.py
```

Expected output:
```
INFO:     Started server process [XXXX]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8005
```

### Browser - Access Frontend
Open your browser and navigate to:
```
http://localhost:8005/static/
```

You should see the JLR Video Step Splitter interface.

## Step 8: Test the Application

1. **Upload a video**:
   - Click "Choose File"
   - Select a test video (MP4, AVI, MOV, MKV)
   - Click "Process Video"

2. **Wait for processing**:
   - First run downloads Whisper model (~500MB)
   - Processing time depends on video length
   - Monitor the console for progress

3. **Verify output**:
   - Check if steps are detected
   - Verify transcripts appear in all 3 languages
   - Try asking a question in the Q&A section

## Troubleshooting

### FFmpeg Not Found
```bash
# Check if FFmpeg is in PATH
where ffmpeg  # Windows
which ffmpeg  # macOS/Linux

# If not found, add to PATH or reinstall
```

### Python Module Errors
```bash
# Reinstall all dependencies
pip install --upgrade --force-reinstall -r backend/requirements.txt
```

### Groq API Key Issues
```bash
# Verify .env file exists in project root
# Check that GROQ_API_KEY is set correctly
# Test API key at https://console.groq.com
```

### Port 8005 Already in Use
```bash
# Kill the process using port 8005
# Windows:
netstat -ano | findstr :8005
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :8005
kill -9 <PID>
```

### Whisper Slow on First Run
- First run downloads the base Whisper model (~500MB)
- Takes 2-5 minutes depending on internet speed
- Subsequent runs will be much faster

### Out of Memory Errors
- Reduce video length for testing
- Ensure 4GB+ RAM is available
- Close other applications

## Project Structure After Setup

```
JLR/
├── .github/                    # GitHub templates
├── .venv/                      # Virtual environment (created)
├── backend/
│   ├── __pycache__/           # Python cache
│   ├── main.py                # FastAPI server
│   ├── qa_chatbot.py          # Q&A system
│   └── requirements.txt        # Dependencies
├── frontend/
│   ├── index.html             # Main UI
│   ├── script.js              # Client logic
│   ├── style.css              # Styling
│   └── uploads/               # Video storage (created on first run)
├── .env                       # Environment variables (created)
├── .env.example               # Template (don't edit)
├── .gitattributes            # Git configuration
├── .gitignore                # Git ignore rules
├── CHANGELOG.md              # Version history
├── CONTRIBUTING.md           # Contribution guide
├── LICENSE                   # MIT License
├── README.md                 # Project documentation
└── SETUP.md                  # This file
```

## Next Steps

1. **Explore the code**: Check `backend/main.py` and `frontend/script.js`
2. **Test features**: Try editing segments, asking questions
3. **Contribute**: See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines
4. **Deploy**: Consider containerizing with Docker for production

## Environment Variables Reference

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| GROQ_API_KEY | Yes | API key for Q&A functionality | `gsk_...` |
| WHISPER_MODEL | No | Whisper model size | `base`, `small`, `medium` |
| LOG_LEVEL | No | Application log level | `INFO`, `DEBUG` |

## Performance Tips

1. **Use smaller Whisper models** for faster processing:
   ```bash
   export WHISPER_MODEL=tiny  # or 'base' (default)
   ```

2. **Close unnecessary applications** to free up RAM

3. **Use SSD storage** for faster video processing

4. **Test with shorter videos** first (under 5 minutes)

## Security Reminders

- ✅ Never commit `.env` with real API keys
- ✅ Keep Groq API key confidential
- ✅ Don't share API keys in issues or PRs
- ✅ Use `.gitignore` to prevent accidental commits
- ✅ Rotate API keys regularly

## Getting Help

- Check [README.md](README.md) for feature documentation
- Review [CONTRIBUTING.md](CONTRIBUTING.md) for code standards
- Check GitHub issues for similar problems
- Create a new issue with detailed error information

## Success Checklist

- [ ] Python 3.8+ installed
- [ ] FFmpeg installed and in PATH
- [ ] Virtual environment created and activated
- [ ] All Python packages installed
- [ ] `.env` file created with GROQ_API_KEY
- [ ] Backend server runs without errors
- [ ] Frontend loads at http://localhost:8005/static/
- [ ] Can upload and process a test video
- [ ] Segments display with transcripts
- [ ] Q&A section responds to questions

Once all items are checked, you're ready to start using JLR! 🚀

---

**Need help?** Open an issue on GitHub with:
- Your OS and Python version
- Full error message and stack trace
- Steps you took before the error occurred
