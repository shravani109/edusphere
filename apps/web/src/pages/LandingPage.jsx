import React from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, BookOpen, Users, Brain, Video, TrendingUp, Award, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Web3AnimatedScene from '@/components/Web3AnimatedScene.jsx';
const LandingPage = () => {
  const navigate = useNavigate();
  const handleLogin = role => {
    navigate('/login', {
      state: {
        role
      }
    });
  };
  return <>
      <Helmet>
        <title>EduPlatform - AI-Powered Learning for Students, Teachers & Parents</title>
        <meta name="description" content="Transform education with AI-powered learning, real-time emotion detection, interactive video lectures, and comprehensive performance analytics for students, teachers, and parents." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-green-400 via-teal-400 to-blue-500 overflow-hidden">
        <header className="p-6 relative z-10">
          <div className="container mx-auto flex items-center justify-between">
            <h1 className="text-3xl font-bold text-white">EduSphere</h1>
            <nav className="hidden md:flex gap-6 text-white">
              <a href="#features" className="hover:underline">Features</a>
              <a href="#about" className="hover:underline">About</a>
              <a href="#contact" className="hover:underline">Contact</a>
            </nav>
          </div>
        </header>

        <section className="container mx-auto px-6 py-12 md:py-20 relative z-10">
          <div className="flex flex-col items-center text-center mb-16">
            <motion.h2 initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight max-w-4xl">
              ALL ABOUT 
EDUSPHERE
            </motion.h2>
            <motion.p initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: 0.2
          }} className="text-xl md:text-2xl text-white/90 mb-10 max-w-2xl">
              AI-powered education platform with emotion detection, personalized learning, and comprehensive analytics
            </motion.p>

            <div className="flex flex-wrap justify-center gap-4 md:gap-6 mb-16">
              <motion.div whileHover={{
              scale: 1.05
            }} whileTap={{
              scale: 0.95
            }}>
                <Button onClick={() => handleLogin('student')} className="bg-white text-blue-600 hover:bg-gray-100 px-6 py-6 md:px-8 text-base md:text-lg rounded-2xl shadow-xl" size="lg">
                  <GraduationCap className="mr-2 w-5 h-5 md:w-6 md:h-6" />
                  Student Login
                </Button>
              </motion.div>
              <motion.div whileHover={{
              scale: 1.05
            }} whileTap={{
              scale: 0.95
            }}>
                <Button onClick={() => handleLogin('teacher')} className="bg-white text-green-600 hover:bg-gray-100 px-6 py-6 md:px-8 text-base md:text-lg rounded-2xl shadow-xl" size="lg">
                  <BookOpen className="mr-2 w-5 h-5 md:w-6 md:h-6" />
                  Teacher Login
                </Button>
              </motion.div>
              <motion.div whileHover={{
              scale: 1.05
            }} whileTap={{
              scale: 0.95
            }}>
                <Button onClick={() => handleLogin('parent')} className="bg-white text-purple-600 hover:bg-gray-100 px-6 py-6 md:px-8 text-base md:text-lg rounded-2xl shadow-xl" size="lg">
                  <Users className="mr-2 w-5 h-5 md:w-6 md:h-6" />
                  Parent Login
                </Button>
              </motion.div>
            </div>

            {/* Web3 Animated Scene replaces the static image */}
            <div className="w-full mt-8">
              <Web3AnimatedScene />
            </div>
          </div>

          <div id="features" className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20 mt-24">
            <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.1
          }} className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-shadow">
              <Brain className="w-16 h-16 text-blue-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2 text-gray-900 text-center">AI-Powered Learning</h3>
              <p className="text-gray-600 text-center">Intelligent doubt-solving chatbot with emotion detection and personalized responses</p>
            </motion.div>
            <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.2
          }} className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-shadow">
              <Video className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2 text-gray-900 text-center">Interactive Video Lectures</h3>
              <p className="text-gray-600 text-center">High-quality educational content with real-time emotion tracking and engagement monitoring</p>
            </motion.div>
            <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.3
          }} className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-shadow">
              <TrendingUp className="w-16 h-16 text-purple-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2 text-gray-900 text-center">Performance Analytics</h3>
              <p className="text-gray-600 text-center">Track progress with detailed insights, feedback, and comprehensive performance reports</p>
            </motion.div>
            <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.4
          }} className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-shadow">
              <Award className="w-16 h-16 text-orange-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2 text-gray-900 text-center">Gamified Learning</h3>
              <p className="text-gray-600 text-center">Earn achievements, maintain streaks, and stay motivated with interactive challenges</p>
            </motion.div>
          </div>

          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} transition={{
          delay: 0.5
        }} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-12 text-white text-center shadow-2xl">
            <MessageSquare className="w-20 h-20 mx-auto mb-6 text-white" />
            <h3 className="text-3xl font-bold mb-4">Real-Time Emotion Detection</h3>
            <p className="text-lg max-w-2xl mx-auto text-white/90">
              Our advanced AI monitors student emotions during learning sessions, providing timely support and interventions
              to ensure optimal learning conditions and mental well-being.
            </p>
          </motion.div>
        </section>

        <footer className="bg-black/20 backdrop-blur-sm py-8 mt-10 relative z-10">
          <div className="container mx-auto px-6 text-center text-white/80">
            <p className="mb-4">&copy; 2026 EduPlatform. All rights reserved.</p>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <a href="#about" className="hover:text-white transition-colors">About Us</a>
              <a href="#contact" className="hover:text-white transition-colors">Contact</a>
              <a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#terms" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </footer>
      </div>
    </>;
};
export default LandingPage;