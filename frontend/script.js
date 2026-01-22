// Translation object
const translations = {
    en: {
        title: "Keyword-Based Instructional Video Step Splitter",
        subtitle: "Upload a video to automatically detect steps and generate captions.",
        processBtn: "Process Video",
        loading: "Processing... This may take a few minutes.",
        stepsTitle: "Steps",
        transcriptTitle: "Full Transcript",
        segmentsTitle: "Video Segments",
        qaTitle: "Ask Questions About the Transcript",
        questionPlaceholder: "Ask a question about the video transcript...",
        askBtn: "Ask",
        step: "Step",
        readMore: "Read More",
        readLess: "Read Less"
    },
    hi: {
        title: "कीवर्ड-आधारित निर्देशात्मक वीडियो चरण विभाजक",
        subtitle: "चरणों का स्वचालित रूप से पता लगाने और कैप्शन बनाने के लिए एक वीडियो अपलोड करें।",
        processBtn: "वीडियो प्रोसेस करें",
        loading: "प्रोसेसिंग हो रही है... इसमें कुछ मिनट लग सकते हैं।",
        stepsTitle: "चरण",
        transcriptTitle: "पूर्ण प्रतिलेख",
        segmentsTitle: "वीडियो खंड",
        qaTitle: "प्रतिलेख के बारे में प्रश्न पूछें",
        questionPlaceholder: "वीडियो प्रतिलेख के बारे में एक प्रश्न पूछें...",
        askBtn: "पूछें",
        step: "चरण",
        readMore: "और पढ़ें",
        readLess: "कम पढ़ें"
    },
    mr: {
        title: "कीवर्ड-आधारित सूचनात्मक व्हिडिओ पायरी विभाजक",
        subtitle: "पायऱ्या स्वयंचलितपणे शोधण्यासाठी आणि मथळे तयार करण्यासाठी व्हिडिओ अपलोड करा.",
        processBtn: "व्हिडिओ प्रक्रिया करा",
        loading: "प्रक्रिया सुरू आहे... यास काही मिनिटे लागू शकतात.",
        stepsTitle: "पायऱ्या",
        transcriptTitle: "संपूर्ण प्रतिलेख",
        segmentsTitle: "व्हिडिओ विभाग",
        qaTitle: "प्रतिलेखाबद्दल प्रश्न विचारा",
        questionPlaceholder: "व्हिडिओ प्रतिलेखाबद्दल प्रश्न विचारा...",
        askBtn: "विचारा",
        step: "पायरी",
        readMore: "अधिक वाचा",
        readLess: "कमी वाचा"
    }
};

let currentLanguage = 'en';

// Language toggle functionality
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', async function() {
        const lang = this.getAttribute('data-lang');
        if (lang === currentLanguage) return;
        
        currentLanguage = lang;
        
        // Update active button
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        // Translate static text
        translateStaticContent(lang);
        
        // Translate dynamic content if available
        if (window.currentTranscript) {
            await translateDynamicContent(lang);
        }
    });
});

function translateStaticContent(lang) {
    const trans = translations[lang];
    
    // Translate elements with data-translate attribute
    document.querySelectorAll('[data-translate]').forEach(el => {
        const key = el.getAttribute('data-translate');
        if (trans[key]) {
            el.textContent = trans[key];
        }
    });
    
    // Translate placeholders
    document.querySelectorAll('[data-translate-placeholder]').forEach(el => {
        const key = el.getAttribute('data-translate-placeholder');
        if (trans[key]) {
            el.placeholder = trans[key];
        }
    });
}

async function translateDynamicContent(lang) {
    if (lang === 'en') {
        // Restore original English content
        if (window.originalTranscript) {
            document.getElementById('transcript').textContent = window.originalTranscript;
        }
        if (window.originalSteps) {
            updateStepsDisplay(window.originalSteps, lang);
        }
        if (window.originalChatMessages) {
            restoreChatMessages();
        }
    } else {
        // Translate transcript
        const transcriptEl = document.getElementById('transcript');
        if (window.originalTranscript) {
            const translated = await translateText(window.originalTranscript, lang);
            transcriptEl.textContent = translated;
        }
        
        // Translate steps
        if (window.originalSteps) {
            const translatedSteps = await Promise.all(
                window.originalSteps.map(async step => ({
                    ...step,
                    text: await translateText(step.text, lang),
                    title: await translateText(step.title, lang)
                }))
            );
            updateStepsDisplay(translatedSteps, lang);
        }
        
        // Translate chat messages
        await translateChatMessages(lang);
    }
}

async function translateText(text, targetLang) {
    try {
        const response = await fetch('/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: text,
                target_language: targetLang
            })
        });
        
        if (!response.ok) {
            throw new Error('Translation failed');
        }
        
        const result = await response.json();
        return result.translated_text;
    } catch (error) {
        console.error('Translation error:', error);
        return text; // Return original text if translation fails
    }
}

function updateStepsDisplay(steps, lang) {
    const trans = translations[lang];
    
    // Store steps globally for later access
    window.currentSteps = steps;
    window.stepsData = JSON.parse(JSON.stringify(steps)); // Store editable copy
    
    // Update steps list in sidebar
    const stepsList = document.getElementById('stepsList');
    stepsList.innerHTML = '';
    steps.forEach((step, index) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.textContent = `${trans.step} ${step.number}: ${step.title}`;
        a.setAttribute('data-step-id', index);
        a.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove active class from all steps
            document.querySelectorAll('#stepsList a').forEach(item => {
                item.classList.remove('active');
            });
            // Add active class to clicked step
            a.classList.add('active');
            // Show step details on the right
            showStepDetails(step);
            // Sync video
            const videoPlayer = document.getElementById('videoPlayer');
            videoPlayer.currentTime = step.start_time;
        });
        li.appendChild(a);
        stepsList.appendChild(li);
    });
    
    // Update segments with 5-column structure (added Actions column)
    const segmentsList = document.getElementById('segmentsList');
    segmentsList.innerHTML = '';
    
    // Create header row
    const headerRow = document.createElement('div');
    headerRow.className = 'segment-table-header';
    headerRow.innerHTML = `
        <div class="segment-col segment-col-video"><strong>Video</strong></div>
        <div class="segment-col segment-col-en"><strong>English</strong></div>
        <div class="segment-col segment-col-hi"><strong>हिंदी</strong></div>
        <div class="segment-col segment-col-mr"><strong>मराठी</strong></div>
        <div class="segment-col segment-col-actions"><strong>Actions</strong></div>
    `;
    segmentsList.appendChild(headerRow);
    
    steps.forEach((step, index) => {
        const segmentRow = document.createElement('div');
        segmentRow.className = 'segment-table-row';
        segmentRow.id = `segment-row-${index}`;

        // Video Column
        const videoCol = document.createElement('div');
        videoCol.className = 'segment-col segment-col-video';
        
        const thumbnailImg = document.createElement('img');
        thumbnailImg.src = step.thumbnail_path;
        thumbnailImg.className = 'segment-table-thumbnail';
        thumbnailImg.alt = `${trans.step} ${step.number}`;
        thumbnailImg.style.cursor = 'pointer';
        
        thumbnailImg.addEventListener('click', () => {
            const videoPlayer = document.getElementById('videoPlayer');
            videoPlayer.currentTime = step.start_time;
            videoPlayer.play();
        });
        
        videoCol.appendChild(thumbnailImg);

        // English Transcript Column
        const enCol = document.createElement('div');
        enCol.className = 'segment-col segment-col-en';
        enCol.id = `en-col-${index}`;
        enCol.innerHTML = `<div class="transcript-text">${step.text}</div>`;

        // Hindi Transcript Column
        const hiCol = document.createElement('div');
        hiCol.className = 'segment-col segment-col-hi';
        hiCol.id = `hi-col-${index}`;
        hiCol.innerHTML = '<div class="transcript-text loading">Translating...</div>';

        // Marathi Transcript Column
        const mrCol = document.createElement('div');
        mrCol.className = 'segment-col segment-col-mr';
        mrCol.id = `mr-col-${index}`;
        mrCol.innerHTML = '<div class="transcript-text loading">Translating...</div>';

        // Actions Column
        const actionsCol = document.createElement('div');
        actionsCol.className = 'segment-col segment-col-actions';
        actionsCol.id = `actions-col-${index}`;
        
        const editBtn = document.createElement('button');
        editBtn.className = 'action-btn';
        editBtn.textContent = '✎ Edit';
        editBtn.addEventListener('click', () => {
            enableEditMode(index, step);
        });
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'action-btn delete';
        deleteBtn.textContent = '🗑 Delete';
        deleteBtn.addEventListener('click', () => {
            deleteSegment(index);
        });
        
        const addBeforeBtn = document.createElement('button');
        addBeforeBtn.className = 'action-btn add';
        addBeforeBtn.textContent = '+ Before';
        addBeforeBtn.addEventListener('click', () => {
            addSegment(index, 'before');
        });
        
        const addAfterBtn = document.createElement('button');
        addAfterBtn.className = 'action-btn add';
        addAfterBtn.textContent = '+ After';
        addAfterBtn.addEventListener('click', () => {
            addSegment(index, 'after');
        });
        
        actionsCol.appendChild(editBtn);
        actionsCol.appendChild(deleteBtn);
        actionsCol.appendChild(addBeforeBtn);
        actionsCol.appendChild(addAfterBtn);

        segmentRow.appendChild(videoCol);
        segmentRow.appendChild(enCol);
        segmentRow.appendChild(hiCol);
        segmentRow.appendChild(mrCol);
        segmentRow.appendChild(actionsCol);
        
        segmentsList.appendChild(segmentRow);
        
        // Store original text for translations
        step.originalText = step.text;
        step.hindiText = '';
        step.marathiText = '';
        
        // Translate to Hindi and Marathi
        translateSegment(step.text, 'hi', hiCol, index);
        translateSegment(step.text, 'mr', mrCol, index);
    });
}

function translateSegment(text, language, targetElement, index) {
    const langMap = { 'hi': 'hindi', 'mr': 'marathi' };
    
    fetch('/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            text: text,
            target_language: langMap[language]
        })
    })
    .then(response => response.json())
    .then(data => {
        targetElement.innerHTML = `<div class="transcript-text">${data.translated_text}</div>`;
        // Store the translation
        if (window.stepsData && window.stepsData[index]) {
            if (language === 'hi') {
                window.stepsData[index].hindiText = data.translated_text;
            } else if (language === 'mr') {
                window.stepsData[index].marathiText = data.translated_text;
            }
        }
    })
    .catch(error => {
        console.error('Translation error:', error);
        targetElement.innerHTML = `<div class="transcript-text error">Translation failed</div>`;
    });
}

function enableEditMode(index, step) {
    const row = document.getElementById(`segment-row-${index}`);
    const enCol = document.getElementById(`en-col-${index}`);
    const hiCol = document.getElementById(`hi-col-${index}`);
    const mrCol = document.getElementById(`mr-col-${index}`);
    const actionsCol = document.getElementById(`actions-col-${index}`);
    
    // Get current text values
    const enText = enCol.querySelector('.transcript-text')?.textContent || step.text;
    const hiText = hiCol.querySelector('.transcript-text')?.textContent || '';
    const mrText = mrCol.querySelector('.transcript-text')?.textContent || '';
    
    // Create edit inputs
    enCol.innerHTML = `<textarea class="segment-edit-input" id="en-input-${index}" placeholder="English transcript">${enText}</textarea>`;
    hiCol.innerHTML = `<textarea class="segment-edit-input" id="hi-input-${index}" placeholder="हिंदी प्रतिलेख">${hiText}</textarea>`;
    mrCol.innerHTML = `<textarea class="segment-edit-input" id="mr-input-${index}" placeholder="मराठी प्रतिलेख">${mrText}</textarea>`;
    
    // Replace actions with save/cancel buttons
    actionsCol.innerHTML = `
        <div class="edit-controls">
            <button class="save-btn" onclick="saveSegmentEdit(${index})">✓ Save</button>
            <button class="cancel-btn" onclick="cancelSegmentEdit(${index})">✕ Cancel</button>
        </div>
    `;
    
    row.classList.add('segment-edit-mode');
}

function saveSegmentEdit(index) {
    const enInput = document.getElementById(`en-input-${index}`);
    const hiInput = document.getElementById(`hi-input-${index}`);
    const mrInput = document.getElementById(`mr-input-${index}`);
    
    const enText = enInput.value.trim();
    const hiText = hiInput.value.trim();
    const mrText = mrInput.value.trim();
    
    if (!enText) {
        alert('English transcript cannot be empty');
        return;
    }
    
    // Update the steps data
    if (window.stepsData && window.stepsData[index]) {
        window.stepsData[index].text = enText;
        window.stepsData[index].hindiText = hiText;
        window.stepsData[index].marathiText = mrText;
    }
    
    // Refresh the display
    updateStepsDisplay();
}

function cancelSegmentEdit(index) {
    // Refresh the display to revert changes
    updateStepsDisplay();
}

function deleteSegment(index) {
    if (confirm('Are you sure you want to delete this segment?')) {
        if (window.stepsData) {
            window.stepsData.splice(index, 1);
            // Renumber remaining steps
            window.stepsData.forEach((step, i) => {
                step.number = i + 1;
            });
        }
        updateStepsDisplay();
    }
}

function addSegment(index, position) {
    if (!window.stepsData) return;
    
    const newSegment = {
        number: 0,
        start_time: 0,
        end_time: 0,
        text: 'New segment text - Edit to add your transcript',
        hindiText: '',
        marathiText: '',
        thumbnail_path: window.stepsData[index]?.thumbnail_path || ''
    };
    
    const insertIndex = position === 'before' ? index : index + 1;
    window.stepsData.splice(insertIndex, 0, newSegment);
    
    // Renumber all steps
    window.stepsData.forEach((step, i) => {
        step.number = i + 1;
    });
    
    updateStepsDisplay();
}

async function translateChatMessages(lang) {
    const chatMessages = document.getElementById('chatMessages');
    const messages = chatMessages.querySelectorAll('.message');
    
    if (!window.originalChatTexts) {
        window.originalChatTexts = Array.from(messages).map(msg => msg.textContent);
    }
    
    for (let i = 0; i < messages.length; i++) {
        const translated = await translateText(window.originalChatTexts[i], lang);
        messages[i].textContent = translated;
    }
}

function restoreChatMessages() {
    if (window.originalChatTexts) {
        const chatMessages = document.getElementById('chatMessages');
        const messages = chatMessages.querySelectorAll('.message');
        messages.forEach((msg, i) => {
            if (window.originalChatTexts[i]) {
                msg.textContent = window.originalChatTexts[i];
            }
        });
    }
}

document.getElementById('processBtn').addEventListener('click', async () => {
    const fileInput = document.getElementById('videoFile');
    const file = fileInput.files[0];

    if (!file) {
        alert('Please select a video file.');
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    document.getElementById('processBtn').disabled = true;
    document.getElementById('loading').style.display = 'block';
    document.getElementById('results').style.display = 'none';

    try {
        const response = await fetch('/process-video', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Processing failed');
        }

        const result = await response.json();

        // Set video source
        const videoPlayer = document.getElementById('videoPlayer');
        videoPlayer.src = result.video_path;

        // Set captions
        const captionTrack = document.getElementById('captionTrack');
        captionTrack.src = result.vtt_path;
        videoPlayer.textTracks[0].mode = 'showing';

        // Store original data
        window.currentTranscript = result.transcript;
        window.originalTranscript = result.transcript;
        window.originalSteps = result.steps;

        // Set transcript
        document.getElementById('transcript').textContent = result.transcript;

        // Display steps in current language
        updateStepsDisplay(result.steps, currentLanguage);

        // Show results
        document.getElementById('results').style.display = 'block';
        
        // Auto-select first step and show details
        setTimeout(() => {
            const firstStepLi = document.querySelector('#stepsList li:first-child');
            if (firstStepLi && result.steps.length > 0) {
                firstStepLi.classList.add('active');
                showStepDetails(result.steps[0]);
            }
        }, 100);
        
        // If not in English, translate content
        if (currentLanguage !== 'en') {
            await translateDynamicContent(currentLanguage);
        }
    } catch (error) {
        alert('Error processing video: ' + error.message);
    } finally {
        document.getElementById('processBtn').disabled = false;
        document.getElementById('loading').style.display = 'none';
    }
});

// Q&A functionality
document.getElementById('askBtn').addEventListener('click', async () => {
    const questionInput = document.getElementById('questionInput');
    const question = questionInput.value.trim();

    if (!question) {
        alert('Please enter a question.');
        return;
    }

    if (!window.currentTranscript) {
        alert('Please process a video first.');
        return;
    }

    // Add user message
    addMessage(question, 'user');

    // Disable input
    questionInput.disabled = true;
    document.getElementById('askBtn').disabled = true;

    try {
        const response = await fetch('/ask-question', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                transcript: window.originalTranscript || window.currentTranscript,
                question: question
            })
        });

        if (!response.ok) {
            throw new Error('Failed to get answer');
        }

        const result = await response.json();
        addMessage(result.answer, 'bot');

    } catch (error) {
        addMessage('Sorry, I encountered an error: ' + error.message, 'bot');
    } finally {
        questionInput.disabled = false;
        document.getElementById('askBtn').disabled = false;
        questionInput.value = '';
        questionInput.focus();
    }
});

function addMessage(text, type) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Store original text for translation
    if (!window.originalChatTexts) {
        window.originalChatTexts = [];
    }
    window.originalChatTexts.push(text);
}

function showStepDetails(step) {
    const stepDetails = document.getElementById('stepDetails');
    const duration = (step.end_time - step.start_time).toFixed(2);
    
    stepDetails.innerHTML = `
        <h3>Step ${step.number}</h3>
        <div class="step-time">${step.start_time.toFixed(2)}s - ${step.end_time.toFixed(2)}s (${duration}s)</div>
        <p><strong>Description:</strong></p>
        <p>${step.text}</p>
    `;
}

// Tab switching functionality
document.addEventListener('DOMContentLoaded', () => {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            
            // Remove active class from all buttons and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            btn.classList.add('active');
            document.getElementById(tabName + 'Content').classList.add('active');
        });
    });
});