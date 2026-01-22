from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os
import tempfile
import subprocess
import whisper
import re
import shutil
from typing import List, Dict
from pydantic import BaseModel
import logging
from langchain_groq import ChatGroq
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_text_splitters import CharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from dotenv import load_dotenv
from deep_translator import GoogleTranslator

# Load environment variables from .env file
load_dotenv()

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def get_ffmpeg_path():
    """Get FFmpeg path."""
    # Try common installation paths
    possible_paths = [
        r"C:\Users\DELL\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.0.1-full_build\bin\ffmpeg.exe",
        shutil.which("ffmpeg"),  # Try system PATH
    ]
    
    for path in possible_paths:
        if path and os.path.exists(path):
            return path
    
    raise RuntimeError(
        "FFmpeg not found. Please install FFmpeg from https://ffmpeg.org/download.html"
    )

app = FastAPI(title="Video Step Splitter MVP")

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for frontend
static_dir = os.path.join(os.path.dirname(__file__), "..", "frontend")
print(f"Static directory: {static_dir}")
print(f"Static directory exists: {os.path.exists(static_dir)}")
app.mount("/static", StaticFiles(directory=static_dir), name="static")

# Serve uploaded files
uploads_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "uploads")
os.makedirs(uploads_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# Load Whisper model (small for MVP) - lazy load
model = None

def get_whisper_model():
    global model
    if model is None:
        logger.info("Loading Whisper model...")
        try:
            model = whisper.load_model("small")
            logger.info("Whisper model loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load Whisper model: {str(e)}")
            raise RuntimeError(f"Failed to load Whisper model. Error: {str(e)}")
    return model

# Keywords for step detection
STEP_KEYWORDS = [
    "step one", "step two", "step three", "step four", "step five",
    "next step", "after that", "now we will", "finally", "then",
    "first", "second", "third", "fourth", "fifth", "add"
]

class Step(BaseModel):
    number: int
    start_time: float
    end_time: float
    text: str
    title: str
    segment_video_path: str
    thumbnail_path: str

class ProcessingResult(BaseModel):
    video_path: str
    vtt_path: str
    steps: List[Step]
    transcript: str

class QARequest(BaseModel):
    transcript: str
    question: str

class QAResponse(BaseModel):
    answer: str

class TranslateRequest(BaseModel):
    text: str
    target_language: str

class TranslateResponse(BaseModel):
    translated_text: str

def extract_audio(video_path: str, audio_path: str):
    """Extract audio from video using FFmpeg."""
    logger.info(f"Extracting audio from {video_path} to {audio_path}")
    ffmpeg_path = get_ffmpeg_path()
    cmd = [
        ffmpeg_path, "-i", video_path, "-vn", "-acodec", "pcm_s16le",
        "-ar", "16000", "-ac", "1", audio_path, "-y"
    ]
    subprocess.run(cmd, check=True)
    logger.info("Audio extraction completed")

def transcribe_audio(audio_path: str) -> Dict:
    """Transcribe audio using Whisper."""
    logger.info(f"Starting transcription for {audio_path}")
    model = get_whisper_model()
    
    # Set FFmpeg path for Whisper's internal subprocess calls
    ffmpeg_bin_dir = r"C:\Users\DELL\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.0.1-full_build\bin"
    original_path = os.environ.get('PATH', '')
    os.environ['PATH'] = ffmpeg_bin_dir + ";" + original_path
    
    try:
        result = model.transcribe(audio_path, language="en")
        logger.info(f"Transcription completed, segments: {len(result['segments'])}")
        return result
    except Exception as e:
        logger.error(f"Transcription error: {str(e)}")
        raise
    finally:
        os.environ['PATH'] = original_path

def detect_steps(transcript_segments: List[Dict]) -> List[Dict]:
    """Detect steps based on keywords."""
    logger.info(f"Detecting steps from {len(transcript_segments)} segments")
    steps = []
    current_step = None
    step_number = 0

    for segment in transcript_segments:
        text = segment["text"].lower()
        start = segment["start"]
        end = segment["end"]

        keyword_found = any(keyword in text for keyword in STEP_KEYWORDS)

        if keyword_found or current_step is None:
            if current_step:
                current_step["end_time"] = start
                steps.append(current_step)

            step_number += 1
            current_step = {
                "number": step_number,
                "start_time": start,
                "end_time": end,
                "text": segment["text"].strip(),
                "title": segment["text"].strip()[:1000] + "..." if len(segment["text"]) > 1000 else segment["text"].strip()
            }
        else:
            current_step["text"] += " " + segment["text"].strip()
            current_step["end_time"] = end
            if len(current_step["title"]) < 1000:
                current_step["title"] = current_step["text"][:1000] + "..."

    if current_step:
        steps.append(current_step)

    logger.info(f"Detected {len(steps)} steps")
    return steps

def trim_video_segment(input_path: str, output_path: str, start_time: float, end_time: float):
    """Trim a video segment using FFmpeg with re-encoding for better compatibility."""
    duration = end_time - start_time
    ffmpeg_path = get_ffmpeg_path()
    cmd = [
        ffmpeg_path, "-ss", str(start_time), "-i", input_path, "-t", str(duration),
        "-c:v", "libx264", "-c:a", "aac", "-strict", "experimental",
        output_path, "-y"
    ]
    subprocess.run(cmd, check=True)
    logger.info(f"Segment saved to {output_path}")

def generate_thumbnail(video_path: str, thumbnail_path: str, time: float):
    """Generate a thumbnail from a video at a specific time."""
    ffmpeg_path = get_ffmpeg_path()
    cmd = [
        ffmpeg_path, "-ss", str(time), "-i", video_path,
        "-vframes", "1", "-q:v", "2",
        thumbnail_path, "-y"
    ]
    subprocess.run(cmd, check=True)
    logger.info(f"Thumbnail saved to {thumbnail_path}")

def generate_vtt(transcript_segments: List[Dict], vtt_path: str):
    """Generate WebVTT subtitle file."""
    logger.info(f"Generating VTT file at {vtt_path}")
    with open(vtt_path, "w", encoding="utf-8") as f:
        f.write("WEBVTT\n\n")
        for i, segment in enumerate(transcript_segments, 1):
            start = segment["start"]
            end = segment["end"]
            text = segment["text"].strip()

            start_str = f"{int(start//3600):02d}:{int((start%3600)//60):02d}:{start%60:.3f}"
            end_str = f"{int(end//3600):02d}:{int((end%3600)//60):02d}:{end%60:.3f}"

            f.write(f"{i}\n")
            f.write(f"{start_str} --> {end_str}\n")
            f.write(f"{text}\n\n")
    logger.info("VTT generation completed")

@app.post("/translate", response_model=TranslateResponse)
async def translate_text(request: TranslateRequest):
    try:
        logger.info(f"Translating to {request.target_language}")
        
        translator = GoogleTranslator(source='auto', target=request.target_language)
        translated = translator.translate(request.text)
        
        return TranslateResponse(translated_text=translated)
    except Exception as e:
        logger.error(f"Translation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")

@app.post("/ask-question", response_model=QAResponse)
async def ask_question(request: QARequest):
    try:
        logger.info(f"Received Q&A request: {request.question[:50]}...")

        # Get API key from environment variable
        groq_api_key = os.getenv("GROQ_API_KEY")
        if not groq_api_key:
            raise HTTPException(status_code=500, detail="GROQ_API_KEY not found in environment variables")

        # Initialize Groq LLM with API key from environment
        llm = ChatGroq(
            groq_api_key=groq_api_key,
            model_name="llama-3.3-70b-versatile"
        )

        # Split transcript into chunks
        text_splitter = CharacterTextSplitter(
            separator="\n",
            chunk_size=1000,
            chunk_overlap=200,
            length_function=len
        )
        texts = text_splitter.split_text(request.transcript)

        # Create embeddings and vector store
        embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
        vectorstore = FAISS.from_texts(texts, embeddings)

        # Create retriever
        retriever = vectorstore.as_retriever()

        # Create prompt template
        template = """Answer the question based only on the following context:
{context}

Question: {question}
"""
        prompt = ChatPromptTemplate.from_template(template)

        # Create the RAG chain using LCEL
        rag_chain = (
            {"context": retriever, "question": RunnablePassthrough()}
            | prompt
            | llm
            | StrOutputParser()
        )

        # Get answer
        answer = rag_chain.invoke(request.question)

        logger.info("Q&A completed successfully")
        return QAResponse(answer=answer)

    except Exception as e:
        logger.error(f"Error in Q&A: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Q&A failed: {str(e)}")

@app.post("/process-video", response_model=ProcessingResult)
async def process_video(file: UploadFile = File(...)):
    logger.info(f"Received video upload: {file.filename}")
    if not file.filename.endswith(('.mp4', '.avi', '.mov', '.mkv')):
        logger.error(f"Unsupported file type: {file.filename}")
        raise HTTPException(status_code=400, detail="Unsupported file type")

    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            video_path = os.path.join(temp_dir, "video.mp4")
            audio_path = os.path.join(temp_dir, "audio.wav")
            vtt_path = os.path.join(temp_dir, "subtitles.vtt")

            # Save uploaded video
            with open(video_path, "wb") as f:
                content = await file.read()
                f.write(content)
            logger.info(f"Saved video to {video_path}, size: {len(content)} bytes")

            # Extract audio
            extract_audio(video_path, audio_path)

            # Transcribe
            result = transcribe_audio(audio_path)
            segments = result["segments"]
            transcript = result["text"]

            # Detect steps
            steps = detect_steps(segments)

            # Generate VTT
            generate_vtt(segments, vtt_path)

            # Save permanently
            uploads_dir = "../frontend/uploads"
            os.makedirs(uploads_dir, exist_ok=True)

            perm_video_path = os.path.join(uploads_dir, f"{file.filename}")
            perm_vtt_path = os.path.join(uploads_dir, f"{os.path.splitext(file.filename)[0]}.vtt")

            # Copy files
            import shutil
            shutil.copy(video_path, perm_video_path)
            shutil.copy(vtt_path, perm_vtt_path)
            logger.info(f"Copied files to {perm_video_path} and {perm_vtt_path}")

            # Trim video segments for each step
            for step in steps:
                segment_filename = f"{os.path.splitext(file.filename)[0]}_step_{step['number']}.mp4"
                segment_path = os.path.join(uploads_dir, segment_filename)
                trim_video_segment(perm_video_path, segment_path, step["start_time"], step["end_time"])
                step["segment_video_path"] = f"/uploads/{segment_filename}"
                
                # Generate thumbnail for the segment
                thumbnail_filename = f"{os.path.splitext(file.filename)[0]}_step_{step['number']}_thumb.jpg"
                thumbnail_path = os.path.join(uploads_dir, thumbnail_filename)
                # Use middle of the segment for thumbnail
                thumb_time = step["start_time"] + (step["end_time"] - step["start_time"]) / 2
                generate_thumbnail(perm_video_path, thumbnail_path, thumb_time)
                step["thumbnail_path"] = f"/uploads/{thumbnail_filename}"

            return ProcessingResult(
                video_path=f"/uploads/{file.filename}",
                vtt_path=f"/uploads/{os.path.splitext(file.filename)[0]}.vtt",
                steps=steps,
                transcript=transcript
            )
    except Exception as e:
        logger.error(f"Error processing video: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8005)