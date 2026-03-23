import React, { useState, useRef, useEffect } from 'react';
import { Camera, CameraOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import apiServerClient from '@/lib/apiServerClient';

const EMOTION_ACTIONS = {
    neutral: {
        emoji: '😐', color: 'from-blue-400 to-blue-600',
        bgColor: 'bg-blue-50', borderColor: 'border-blue-300', textColor: 'text-blue-700',
        title: 'Good Going! 👍',
        message: 'You are doing great! Stay focused and keep up the good work.',
        action: 'encourage',
    },
    happy: {
        emoji: '😊', color: 'from-green-400 to-green-600',
        bgColor: 'bg-green-50', borderColor: 'border-green-300', textColor: 'text-green-700',
        title: 'Continue Learning! 🚀',
        message: 'You are in the perfect learning state! Keep going, you are doing amazing!',
        action: 'encourage',
    },
    sad: {
        emoji: '😢', color: 'from-purple-400 to-purple-600',
        bgColor: 'bg-purple-50', borderColor: 'border-purple-300', textColor: 'text-purple-700',
        title: 'Feeling Hopeless? 💙',
        message: 'It is okay to feel this way. Every step forward counts, no matter how small.',
        action: 'motivate',
    },
    disgusted: {
        emoji: '😤', color: 'from-orange-400 to-orange-600',
        bgColor: 'bg-orange-50', borderColor: 'border-orange-300', textColor: 'text-orange-700',
        title: 'Feeling Bored? 🎯',
        message: 'Time for a quick quiz to make learning fun again!',
        action: 'quiz',
    },
    fearful: {
        emoji: '😨', color: 'from-indigo-400 to-indigo-600',
        bgColor: 'bg-indigo-50', borderColor: 'border-indigo-300', textColor: 'text-indigo-700',
        title: 'Feeling Confused? 🤔',
        message: 'No worries! Try reviewing the lecture from the beginning.',
        action: 'review',
    },
    angry: {
        emoji: '😠', color: 'from-red-400 to-red-600',
        bgColor: 'bg-red-50', borderColor: 'border-red-300', textColor: 'text-red-700',
        title: 'Feeling Frustrated? 🧘',
        message: 'Take a calming break with breathing exercises.',
        action: 'relax',
    },
    surprised: {
        emoji: '😲', color: 'from-yellow-400 to-yellow-600',
        bgColor: 'bg-yellow-50', borderColor: 'border-yellow-300', textColor: 'text-yellow-700',
        title: 'Feeling Sleepy? 🧠',
        message: 'Wake up your brain with a fun 5-minute brain game!',
        action: 'braingame',
    },
    confused: {
        emoji: '🤔', color: 'from-amber-400 to-amber-600',
        bgColor: 'bg-amber-50', borderColor: 'border-amber-300', textColor: 'text-amber-700',
        title: 'Lost Focus? 📖',
        message: 'Let me share a short inspiring Indian story to bring you back!',
        action: 'story',
    },
};

const QUIZ_QUESTIONS = [
    { q: 'What is the chemical formula for water?', options: ['H2O', 'CO2', 'NaCl', 'O2'], answer: 0 },
    { q: 'What is 15 x 8?', options: ['100', '120', '110', '130'], answer: 1 },
    { q: 'Which planet is closest to the Sun?', options: ['Venus', 'Earth', 'Mercury', 'Mars'], answer: 2 },
    { q: 'What is the square root of 144?', options: ['11', '13', '14', '12'], answer: 3 },
    { q: 'Who wrote the National Anthem of India?', options: ['Bankim Chandra', 'Rabindranath Tagore', 'Mahatma Gandhi', 'Nehru'], answer: 1 },
];

const BRAIN_GAMES = [
    { name: 'Memory Match', description: 'Find matching pairs!', emoji: '🃏' },
    { name: 'Math Sprint', description: 'Solve 5 quick math problems!', emoji: '🔢' },
    { name: 'Word Scramble', description: 'Unscramble the word!', emoji: '📝' },
];

const INDIAN_STORIES = [
    {
        title: 'The Determined Sparrow',
        story: 'A little sparrow lost her eggs when a wave washed them away. She decided to empty the ocean drop by drop with her beak. Lord Garuda saw her determination and helped her. The ocean returned her eggs.',
        moral: 'Determination and hard work always pays off!',
        emoji: '🐦',
    },
    {
        title: "Eklavya's Dedication",
        story: 'Eklavya was rejected as a student by Dronacharya. But he made a clay statue of the Guru and practiced archery alone. His dedication made him one of the greatest archers ever.',
        moral: 'True learning comes from dedication, not just formal teaching!',
        emoji: '🏹',
    },
    {
        title: 'The Ant and the Grasshopper',
        story: 'While the grasshopper played all summer, the ant worked hard storing food. When winter came, the ant was safe and warm while the grasshopper struggled.',
        moral: 'Study now, enjoy later! Hard work in the present secures the future!',
        emoji: '🐜',
    },
];

const BreathingExercise = ({ onClose }) => {
    const [phase, setPhase] = useState('inhale');
    const [count, setCount] = useState(4);
    const [cycles, setCycles] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCount(prev => {
                if (prev <= 1) {
                    if (phase === 'inhale') { setPhase('hold'); return 4; }
                    if (phase === 'hold') { setPhase('exhale'); return 4; }
                    setCycles(c => c + 1);
                    setPhase('inhale');
                    return 4;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [phase]);

    return (
        <div className="text-center py-2">
            <div className={`w-28 h-28 rounded-full mx-auto flex items-center justify-center transition-all duration-1000 mb-3 ${
                phase === 'inhale' ? 'bg-blue-100' : phase === 'hold' ? 'bg-purple-100' : 'bg-green-100'
            }`}>
                <div>
                    <p className={`text-2xl font-bold ${phase === 'inhale' ? 'text-blue-600' : phase === 'hold' ? 'text-purple-600' : 'text-green-600'}`}>{count}</p>
                    <p className={`text-xs font-medium ${phase === 'inhale' ? 'text-blue-600' : phase === 'hold' ? 'text-purple-600' : 'text-green-600'}`}>
                        {phase === 'inhale' ? 'Breathe In' : phase === 'hold' ? 'Hold' : 'Breathe Out'}
                    </p>
                </div>
            </div>
            <p className="text-gray-500 text-sm mb-3">Cycles: {cycles}/3</p>
            <div className="p-3 bg-green-50 rounded-lg mb-3 text-left">
                <p className="text-xs text-green-700">🌿 Imagine you are in a peaceful forest...</p>
                <p className="text-xs text-green-700">🌊 Hear the gentle sound of flowing water...</p>
                <p className="text-xs text-green-700">🌸 Feel the fresh breeze around you...</p>
            </div>
            {cycles >= 3 ? (
                <Button className="w-full" onClick={onClose}>I feel better! Back to studying 📚</Button>
            ) : (
                <p className="text-xs text-gray-400 text-center">Complete 3 cycles to continue...</p>
            )}
        </div>
    );
};

const QuickQuiz = ({ onClose }) => {
    const [current, setCurrent] = useState(0);
    const [score, setScore] = useState(0);
    const [selected, setSelected] = useState(null);
    const [finished, setFinished] = useState(false);

    const handleAnswer = (idx) => {
        if (selected !== null) return;
        setSelected(idx);
        if (idx === QUIZ_QUESTIONS[current].answer) setScore(s => s + 1);
        setTimeout(() => {
            if (current + 1 >= QUIZ_QUESTIONS.length) setFinished(true);
            else { setCurrent(c => c + 1); setSelected(null); }
        }, 1000);
    };

    if (finished) return (
        <div className="text-center py-4">
            <p className="text-4xl mb-2">🎉</p>
            <p className="text-2xl font-bold text-gray-800">Score: {score}/{QUIZ_QUESTIONS.length}</p>
            <p className="text-gray-500 mt-2 mb-4">
                {score >= 4 ? 'Excellent! You are a star! ⭐' : score >= 3 ? 'Good job! 👍' : 'Keep practicing! 💪'}
            </p>
            <Button className="w-full" onClick={onClose}>Back to Learning 📚</Button>
        </div>
    );

    const q = QUIZ_QUESTIONS[current];
    return (
        <div>
            <div className="flex justify-between items-center mb-3">
                <p className="text-xs text-gray-500">Question {current + 1}/{QUIZ_QUESTIONS.length}</p>
                <p className="text-xs font-semibold text-green-600">Score: {score}</p>
            </div>
            <p className="font-semibold text-gray-800 mb-3 text-sm">{q.q}</p>
            <div className="space-y-2">
                {q.options.map((opt, idx) => (
                    <button key={idx} onClick={() => handleAnswer(idx)}
                        className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${
                            selected === null ? 'bg-gray-50 hover:bg-blue-50 border-gray-200' :
                            idx === q.answer ? 'bg-green-100 border-green-400 text-green-800' :
                            selected === idx ? 'bg-red-100 border-red-400 text-red-800' :
                            'bg-gray-50 border-gray-200 opacity-50'
                        }`}>
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
};

const IndianStory = ({ onClose }) => {
    const story = INDIAN_STORIES[Math.floor(Math.random() * INDIAN_STORIES.length)];
    return (
        <div>
            <div className="text-center mb-3">
                <p className="text-4xl">{story.emoji}</p>
                <h3 className="text-base font-bold text-gray-800 mt-2">{story.title}</h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-3">{story.story}</p>
            <div className="p-3 bg-orange-50 rounded-lg border border-orange-200 mb-4">
                <p className="text-sm font-medium text-orange-800">💡 Moral: {story.moral}</p>
            </div>
            <Button className="w-full" onClick={onClose}>Let's Come Back to Study! 📚</Button>
        </div>
    );
};

const MotivationalMessage = ({ onClose }) => {
    const messages = [
        { quote: 'The secret of getting ahead is getting started.', author: 'Mark Twain', emoji: '🚀' },
        { quote: 'You are braver than you believe, stronger than you seem.', author: 'A.A. Milne', emoji: '💪' },
        { quote: 'Every day is a new beginning. Take a deep breath and start again.', author: 'Unknown', emoji: '🌅' },
        { quote: 'It is the courage to continue that counts.', author: 'Churchill', emoji: '🏆' },
    ];
    const msg = messages[Math.floor(Math.random() * messages.length)];
    return (
        <div className="text-center py-2">
            <p className="text-5xl mb-3">{msg.emoji}</p>
            <p className="text-base font-semibold text-gray-800 italic mb-2">"{msg.quote}"</p>
            <p className="text-sm text-gray-500 mb-4">— {msg.author}</p>
            <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200 mb-4">
                <p className="text-sm text-yellow-800">🌟 You have come so far already. Keep going!</p>
            </div>
            <Button className="w-full" onClick={onClose}>I am Ready! Back to Studying 📚</Button>
        </div>
    );
};

const WebcamEmotionDetection = ({ onEmotionDetected }) => {
    const [isActive, setIsActive] = useState(false);
    const [showConsent, setShowConsent] = useState(false);
    const [emotion, setEmotion] = useState(null);
    const [confidence, setConfidence] = useState(null);
    const [stream, setStream] = useState(null);
    const [error, setError] = useState('');
    const [showActionPopup, setShowActionPopup] = useState(false);
    const [currentAction, setCurrentAction] = useState(null);
    const [videoReady, setVideoReady] = useState(false);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const intervalRef = useRef(null);
    const isActiveRef = useRef(false);
    const lastPopupTime = useRef(0);
    const { toast } = useToast();

    const startWebcam = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current.play().then(() => {
                        setIsActive(true);
                        isActiveRef.current = true;
                        setVideoReady(true);
                        console.log('Webcam ready!');
                    });
                };
            }
            setError('');
        } catch (err) {
            setError('Webcam access denied.');
            console.error('Webcam error:', err);
        }
    };

    const stopWebcam = () => {
        if (stream) { stream.getTracks().forEach(t => t.stop()); setStream(null); }
        if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
        isActiveRef.current = false;
        setIsActive(false);
        setVideoReady(false);
        setEmotion(null);
        setConfidence(null);
    };

    const captureFrame = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return null;
        if (video.readyState !== 4) return null;
        if (!video.videoWidth || !video.videoHeight) return null;
        try {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0);
            const data = canvas.toDataURL('image/jpeg', 0.8);
            if (!data || data === 'data:,') return null;
            return data.split(',')[1];
        } catch (e) {
            console.error('Capture error:', e);
            return null;
        }
    };

    const triggerAction = (detectedEmotion) => {
        const config = EMOTION_ACTIONS[detectedEmotion];
        if (!config) return;
        const now = Date.now();
        if (now - lastPopupTime.current < 60000) return;
        lastPopupTime.current = now;
        setCurrentAction({ emotion: detectedEmotion, ...config });
        setShowActionPopup(true);
    };

    useEffect(() => {
        if (isActive && videoReady) {
            console.log('Starting detection interval...');
            intervalRef.current = setInterval(async () => {
                if (!isActiveRef.current) {
                    clearInterval(intervalRef.current);
                    return;
                }
                const imageBase64 = captureFrame();
                if (!imageBase64) {
                    console.log('Frame not ready...');
                    return;
                }
                console.log('Sending to emotion API...');
                try {
                    const response = await apiServerClient.fetch('/emotion/detect', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ imageBase64, mimeType: 'image/jpeg' })
                    });
                    if (!response.ok) throw new Error('API error');
                    const data = await response.json();
                    console.log('Result:', data.emotion, data.confidence);
                    setEmotion(data.emotion);
                    setConfidence(data.confidence);
                    if (onEmotionDetected) onEmotionDetected(data.emotion, data.suggestions);
                    triggerAction(data.emotion);
                } catch (err) {
                    console.error('Detection error:', err);
                }
            }, 5000);
        }
        return () => {
            if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
        };
    }, [isActive, videoReady]);

    useEffect(() => { return () => stopWebcam(); }, []);

    const emotionConfig = emotion ? EMOTION_ACTIONS[emotion] : null;

    return (
        <>
            <div className="fixed bottom-4 right-4 z-[9999] w-64">
                <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b">
                        <div className="flex items-center gap-2">
                            {isActive && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />}
                            <h3 className="font-semibold text-xs text-gray-800">Emotion Detection</h3>
                        </div>
                        <Button size="sm" variant={isActive ? 'destructive' : 'default'}
                            className="h-7 w-7 p-0"
                            onClick={() => isActive ? stopWebcam() : setShowConsent(true)}>
                            {isActive ? <CameraOff className="w-3 h-3" /> : <Camera className="w-3 h-3" />}
                        </Button>
                    </div>

                    {isActive ? (
                        <div>
                            <video ref={videoRef} autoPlay muted playsInline
                                className="w-full" style={{ height: '140px', objectFit: 'cover' }} />
                            <canvas ref={canvasRef} className="hidden" />
                            {emotionConfig && emotion ? (
                                <div className={`m-2 p-2 rounded-lg border-2 ${emotionConfig.bgColor} ${emotionConfig.borderColor}`}>
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">{emotionConfig.emoji}</span>
                                        <div className="flex-1">
                                            <p className={`text-sm font-bold ${emotionConfig.textColor}`}>
                                                {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
                                            </p>
                                            {confidence && (
                                                <p className="text-xs text-gray-500">{Math.round(confidence * 100)}% confidence</p>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => { lastPopupTime.current = 0; triggerAction(emotion); }}
                                            className={`text-xs font-medium underline ${emotionConfig.textColor}`}>
                                            Help
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="m-2 p-2 bg-gray-50 rounded-lg text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                                        <p className="text-xs text-gray-500">
                                            {videoReady ? 'Detecting emotion...' : 'Starting camera...'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="p-3 text-center">
                            {error && <p className="text-xs text-red-500 mb-2">{error}</p>}
                            <p className="text-xs text-gray-500 mb-2">Detect emotions while learning</p>
                            <Button size="sm" className="w-full text-xs" onClick={() => setShowConsent(true)}>
                                <Camera className="w-3 h-3 mr-1" /> Start Detection
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {showActionPopup && currentAction && (
                <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60"
                    onClick={(e) => { if (e.target === e.currentTarget) setShowActionPopup(false); }}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
                        style={{ maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className={`bg-gradient-to-r ${currentAction.color} p-5 text-white text-center relative`}>
                            <button onClick={() => setShowActionPopup(false)}
                                className="absolute top-3 right-3 text-white/80 hover:text-white bg-white/20 rounded-full p-1">
                                <X className="w-4 h-4" />
                            </button>
                            <p className="text-4xl mb-2">{currentAction.emoji}</p>
                            <h2 className="text-lg font-bold">{currentAction.title}</h2>
                            <p className="text-white/90 text-sm mt-1">{currentAction.message}</p>
                        </div>
                        <div className="p-5">
                            {currentAction.action === 'encourage' && (
                                <div className="text-center">
                                    <div className="grid grid-cols-3 gap-2 mb-4">
                                        {[{ icon: '🎯', text: 'Stay Focused' }, { icon: '📝', text: 'Take Notes' }, { icon: '❓', text: 'Ask Questions' }].map((tip, i) => (
                                            <div key={i} className="p-3 bg-blue-50 rounded-lg text-center">
                                                <p className="text-xl mb-1">{tip.icon}</p>
                                                <p className="text-xs font-medium text-blue-700">{tip.text}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <Button className="w-full" onClick={() => setShowActionPopup(false)}>Continue Learning! 🚀</Button>
                                </div>
                            )}
                            {currentAction.action === 'relax' && <BreathingExercise onClose={() => setShowActionPopup(false)} />}
                            {currentAction.action === 'quiz' && <QuickQuiz onClose={() => setShowActionPopup(false)} />}
                            {currentAction.action === 'review' && (
                                <div>
                                    <p className="text-sm text-gray-600 mb-3 text-center">Here is what you can do:</p>
                                    <div className="space-y-2 mb-4">
                                        {[
                                            { icon: '🔄', text: 'Rewatch the last 5 minutes' },
                                            { icon: '📝', text: 'Check your notes' },
                                            { icon: '🤖', text: 'Ask the AI Chatbot' },
                                            { icon: '💡', text: 'Try a simpler example' },
                                        ].map((tip, i) => (
                                            <div key={i} className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg">
                                                <span className="text-xl">{tip.icon}</span>
                                                <p className="text-sm text-amber-800">{tip.text}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <Button className="w-full" onClick={() => setShowActionPopup(false)}>Got it! Let me Review 📖</Button>
                                </div>
                            )}
                            {currentAction.action === 'motivate' && <MotivationalMessage onClose={() => setShowActionPopup(false)} />}
                            {currentAction.action === 'braingame' && (
                                <div>
                                    <p className="text-sm text-gray-600 mb-3 text-center">Take a 5 min brain break:</p>
                                    <div className="space-y-2 mb-4">
                                        {BRAIN_GAMES.map((game, i) => (
                                            <div key={i} className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-200 cursor-pointer hover:bg-purple-100">
                                                <span className="text-2xl">{game.emoji}</span>
                                                <div>
                                                    <p className="font-semibold text-purple-800 text-sm">{game.name}</p>
                                                    <p className="text-xs text-purple-600">{game.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <Button className="w-full" onClick={() => setShowActionPopup(false)}>I am Refreshed! Back to Study 📚</Button>
                                </div>
                            )}
                            {currentAction.action === 'story' && <IndianStory onClose={() => setShowActionPopup(false)} />}
                        </div>
                    </div>
                </div>
            )}

            <Dialog open={showConsent} onOpenChange={setShowConsent}>
                <DialogContent className="z-[99999]">
                    <DialogHeader>
                        <DialogTitle>Enable Emotion Detection</DialogTitle>
                        <DialogDescription asChild>
                            <div>
                                Your webcam will be used to detect emotions while studying.
                                <ul className="list-disc ml-6 mt-2 space-y-1 text-sm">
                                    <li>Video is processed locally and never stored</li>
                                    <li>Helps provide personalized learning support</li>
                                    <li>You can disable this at any time</li>
                                </ul>
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowConsent(false)}>Decline</Button>
                        <Button onClick={() => { setShowConsent(false); startWebcam(); }}>Accept & Enable</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default WebcamEmotionDetection;
