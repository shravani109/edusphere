import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Minimize2, Maximize2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { useToast } from '@/hooks/use-toast';
import apiServerClient from '@/lib/apiServerClient';

const AIDoubtsolvingChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your AI learning assistant. Ask me any doubts you have!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading || isUnavailable) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await apiServerClient.fetch('/ai/ask-doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: userMessage,
          context: 'General learning',
          studentId: currentUser?.id || 'guest'
        })
      });

      if (response.status === 503) {
        setIsUnavailable(true);
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: 'The AI doubt-solving chatbot is being set up. Please check back soon!' 
        }]);
        setLoading(false);
        return;
      }

      if (!response.ok) throw new Error('Failed to get response');

      const data = await response.json();
      
      if (data.status === 'unavailable') {
        setIsUnavailable(true);
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: data.message || 'The AI doubt-solving chatbot is being set up. Please check back soon!' 
        }]);
        setLoading(false);
        return;
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);

      if (data.emotionDetected) {
        handleEmotionFromText(data.emotionDetected);
      }

      analyzeSentiment(userMessage);
    } catch (error) {
      console.error('Chatbot error:', error);
      toast({
        title: 'Error',
        description: 'Failed to get response. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const analyzeSentiment = async (text) => {
    try {
      const response = await apiServerClient.fetch('/sentiment/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          studentId: currentUser?.id || 'guest'
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.recommendation) {
          setTimeout(() => {
            toast({
              title: 'Suggestion',
              description: data.recommendation,
              duration: 5000
            });
          }, 1000);
        }
      }
    } catch (error) {
      console.error('Sentiment analysis error:', error);
    }
  };

  const handleEmotionFromText = (emotion) => {
    const emotionMessages = {
      confused: 'I notice you might be confused. Let me explain in a different way.',
      frustrated: 'I sense some frustration. Let\'s break this down into smaller steps.',
      anxious: 'Take a deep breath. We\'ll work through this together.',
      curious: 'Great question! Your curiosity will help you learn faster.'
    };

    if (emotionMessages[emotion]) {
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'assistant', content: emotionMessages[emotion] }]);
      }, 500);
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 rounded-full w-14 h-14 shadow-lg z-50"
        size="icon"
      >
        <MessageSquare className="w-6 h-6" />
      </Button>
    );
  }

  return (
    <div className={`fixed ${isMinimized ? 'bottom-4 right-4' : 'bottom-4 right-4 w-96'} bg-white rounded-lg shadow-2xl z-50 flex flex-col ${isMinimized ? 'h-14' : 'h-[500px]'}`}>
      <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-t-lg">
        <h3 className="font-semibold">AI Learning Assistant</h3>
        <div className="flex gap-2">
          <Button
            size="icon"
            variant="ghost"
            className="text-white hover:bg-white/20"
            onClick={() => setIsMinimized(!isMinimized)}
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="text-white hover:bg-white/20"
            onClick={() => setIsOpen(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {isUnavailable ? (
            <div className="p-4 border-t bg-gray-50 flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
              <p className="text-sm text-gray-500 text-center">
                The AI doubt-solving chatbot is being set up.<br/>Please check back soon!
              </p>
            </div>
          ) : (
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask your doubt..."
                  disabled={loading}
                  className="text-gray-900"
                />
                <Button onClick={handleSend} disabled={loading} size="icon">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AIDoubtsolvingChatbot;