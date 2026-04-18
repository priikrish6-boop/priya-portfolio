// Set current year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile Menu Toggle
const menuToggle = document.getElementById('mobile-menu');
const navLinks = document.querySelector('.nav-links');
const menuIcon = menuToggle.querySelector('i');

menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    
    // Toggle icon between bars and times (x)
    if (navLinks.classList.contains('active')) {
        menuIcon.classList.remove('fa-bars');
        menuIcon.classList.add('fa-times');
    } else {
        menuIcon.classList.remove('fa-times');
        menuIcon.classList.add('fa-bars');
    }
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuIcon.classList.remove('fa-times');
        menuIcon.classList.add('fa-bars');
    });
});

// Navbar background change on scroll
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Active link switching on scroll
const sections = document.querySelectorAll('section');
const navItems = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (scrollY >= (sectionTop - sectionHeight / 3)) {
            current = section.getAttribute('id');
        }
    });

    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href').slice(1) === current) {
            item.classList.add('active');
        }
    });
});

// Scroll Animation (Fade In / Slide Up)
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.hidden').forEach((element) => {
    observer.observe(element);
});

// Voice Assistant Web Speech API
const voiceAssistant = document.getElementById('voice-assistant');
const voiceStatus = document.getElementById('voice-status');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    let isListening = false;

    // Pre-load voices
    let availableVoices = [];
    window.speechSynthesis.onvoiceschanged = () => {
        availableVoices = window.speechSynthesis.getVoices();
    };

    const speak = (text) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        
        // Ensure voices are loaded (some browsers need this)
        if (availableVoices.length === 0) {
            availableVoices = window.speechSynthesis.getVoices();
        }
        
        // Try to find a female voice
        const femaleVoice = availableVoices.find(voice => 
            voice.name.includes('Female') || 
            voice.name.includes('female') || 
            voice.name.includes('Zira') ||    // Windows default female voice
            voice.name.includes('Samantha') || // macOS default female voice
            voice.name.includes('Google US English') // Chrome female voice
        );
        
        if (femaleVoice) {
            utterance.voice = femaleVoice;
        }
        
        // Adjust pitch and rate to make the voice sound sweeter and softer
        utterance.pitch = 1.3;  // Slightly higher pitch
        utterance.rate = 0.95;  // Slightly slower rate

        window.speechSynthesis.speak(utterance);
    };

    voiceAssistant.addEventListener('click', () => {
        if (isListening) {
            recognition.stop();
        } else {
            recognition.start();
        }
    });

    recognition.onstart = () => {
        isListening = true;
        voiceAssistant.classList.add('listening');
        voiceStatus.textContent = 'Listening... Speak now.';
        voiceStatus.classList.add('show');
    };

    recognition.onspeechend = () => {
        recognition.stop();
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        voiceStatus.textContent = `You said: "${transcript}"`;
        
        // Commands processing
        setTimeout(() => {
            if (transcript.includes('home')) {
                speak('Going to home section');
                document.getElementById('home').scrollIntoView();
            } else if (transcript.includes('about')) {
                speak('Navigating to about me');
                document.getElementById('about').scrollIntoView();
            } else if (transcript.includes('skills')) {
                speak('Here are my technical skills');
                document.getElementById('skills').scrollIntoView();
            } else if (transcript.includes('projects')) {
                speak('Scrolling to my projects');
                document.getElementById('projects').scrollIntoView();
            } else if (transcript.includes('education')) {
                speak('This is my education background');
                document.getElementById('education').scrollIntoView();
            } else if (transcript.includes('contact')) {
                speak('Here is how you can contact me');
                document.getElementById('contact').scrollIntoView();
            } else if (transcript.includes('hello') || transcript.includes('hi')) {
                speak('Hello! I am Priyanka. Welcome to my portfolio. You can say navigate to projects, or skills, to browse.');
            } else if (transcript.includes('download') || transcript.includes('resume')) {
                speak('Downloading resume now');
                window.open('priya resume.docx', '_blank');
            } else {
                speak("I didn't catch that. Please say a section name like about or projects.");
            }
        }, 500);
        
        setTimeout(() => {
            voiceStatus.classList.remove('show');
            voiceStatus.textContent = 'Hi! I am Priyanka. Click to talk!';
        }, 4000);
    };

    recognition.onerror = (event) => {
        isListening = false;
        voiceAssistant.classList.remove('listening');
        voiceStatus.textContent = 'Error occurred in recognition: ' + event.error;
        speak('Sorry, I couldn\'t hear you properly.');
        
        setTimeout(() => {
            voiceStatus.classList.remove('show');
            voiceStatus.textContent = 'Hi! I am Priyanka. Click to talk!';
        }, 3000);
    };

    recognition.onend = () => {
        isListening = false;
        voiceAssistant.classList.remove('listening');
        if (!voiceStatus.classList.contains('show')) {
            voiceStatus.textContent = 'Hi! I am Priyanka. Click to talk!';
        }
    };

    // Attempt to speak automatically when the page loads
    window.addEventListener('load', () => {
        setTimeout(() => {
            speak('Hello! I am Priyanka.');
        }, 1500);
    });
} else {
    voiceAssistant.style.display = 'none';
    console.warn("Speech Recognition API is not supported in this browser.");
}

// Typing Animation
const typingElement = document.querySelector('.typing-text');
if (typingElement) {
    const textToType = "BCA Student";
    typingElement.textContent = '';
    let i = 0;
    const typeWriter = () => {
        if (i < textToType.length) {
            typingElement.textContent += textToType.charAt(i);
            i++;
            setTimeout(typeWriter, 150);
        }
    };
    // Start typing after a short delay
    setTimeout(typeWriter, 1200);
}
