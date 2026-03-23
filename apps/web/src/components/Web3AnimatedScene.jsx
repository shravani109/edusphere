import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import CharacterBlueHair from './CharacterBlueHair.jsx';
import CharacterPinkHair from './CharacterPinkHair.jsx';
import FloatingBubble from './FloatingBubble.jsx';
import { BlockchainServer, DigitalToken, CryptoCoin, SecurityLock } from './Web3Icons.jsx';

const Web3AnimatedScene = () => {
    const { scrollY } = useScroll();
    const yParallax = useTransform(scrollY, [0, 1000], [0, -150]);
    const opacityParallax = useTransform(scrollY, [0, 500], [1, 0.5]);

    return (
        <motion.div
            style={{ y: yParallax, opacity: opacityParallax }}
            className="relative w-full max-w-4xl mx-auto h-[400px] md:h-[500px] lg:h-[600px] rounded-3xl overflow-hidden bg-gradient-to-br from-teal-500/20 via-blue-500/20 to-purple-500/20 backdrop-blur-sm border border-white/10 shadow-2xl flex items-center justify-center"
        >
            {/* Background decorative elements */}
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-400/30 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-400/30 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

            {/* Characters */}
            <div className="absolute bottom-0 left-[10%] md:left-[20%] transform translate-y-10 md:translate-y-0 z-20">
                <CharacterBlueHair className="w-48 h-48 md:w-64 md:h-64 lg:w-80 lg:h-80 drop-shadow-2xl" />
            </div>

            <div className="absolute bottom-0 right-[10%] md:right-[20%] transform translate-y-10 md:translate-y-0 z-20">
                <CharacterPinkHair className="w-48 h-48 md:w-64 md:h-64 lg:w-80 lg:h-80 drop-shadow-2xl" />
            </div>

            {/* Floating Bubbles */}
            <FloatingBubble
                icon={BlockchainServer}
                size="lg"
                delay={0}
                className="top-[10%] left-[15%] md:left-[25%] z-30"
            />
            <FloatingBubble
                icon={DigitalToken}
                size="md"
                delay={1.5}
                className="top-[20%] right-[15%] md:right-[25%] z-10"
            />
            <FloatingBubble
                icon={CryptoCoin}
                size="sm"
                delay={0.8}
                className="bottom-[40%] left-[35%] md:left-[45%] z-30"
            />
            <FloatingBubble
                icon={SecurityLock}
                size="md"
                delay={2.2}
                className="top-[40%] right-[35%] md:right-[40%] z-10"
            />

            {/* Extra decorative small bubbles */}
            <motion.div
                animate={{ y: [0, -30, 0], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[30%] left-[40%] w-4 h-4 bg-white rounded-full blur-[2px]"
            />
            <motion.div
                animate={{ y: [0, -40, 0], opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-[30%] right-[30%] w-6 h-6 bg-blue-200 rounded-full blur-[3px]"
            />
        </motion.div>
    );
};

export default Web3AnimatedScene;