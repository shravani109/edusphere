import React from 'react';
import { motion } from 'framer-motion';

const CharacterPinkHair = ({ className = "w-64 h-64" }) => {
    return (
        <svg viewBox="0 0 200 250" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="skinPink" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFE0C2" />
                    <stop offset="100%" stopColor="#F0B896" />
                </linearGradient>
                <linearGradient id="hairPink" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F472B6" />
                    <stop offset="100%" stopColor="#DB2777" />
                </linearGradient>
                <linearGradient id="shirtPink" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#A78BFA" />
                    <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
            </defs>

            <g>
                {/* Body/Shirt */}
                <path d="M70 160 C70 130 130 130 130 160 L140 250 L60 250 Z" fill="url(#shirtPink)" />

                {/* Neck */}
                <rect x="90" y="120" width="20" height="20" fill="url(#skinPink)" />

                {/* Animated Head */}
                <motion.g
                    animate={{ rotate: [-5, 5, -5] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: "100px 130px" }}
                >
                    {/* Head */}
                    <circle cx="100" cy="90" r="35" fill="url(#skinPink)" />

                    {/* Face Details */}
                    <path d="M85 85 Q90 80 95 85" stroke="#374151" strokeWidth="2" strokeLinecap="round" fill="none" />
                    <path d="M105 85 Q110 80 115 85" stroke="#374151" strokeWidth="2" strokeLinecap="round" fill="none" />
                    <circle cx="90" cy="90" r="3" fill="#374151" />
                    <circle cx="110" cy="90" r="3" fill="#374151" />
                    <path d="M95 105 Q100 110 105 105" stroke="#374151" strokeWidth="2" strokeLinecap="round" fill="none" />

                    {/* Hair */}
                    <path d="M60 90 C60 40 140 40 140 90 C140 120 120 130 110 110 C100 90 90 100 80 110 C70 130 60 120 60 90 Z" fill="url(#hairPink)" />
                    {/* Hair Buns */}
                    <circle cx="65" cy="60" r="20" fill="url(#hairPink)" />
                    <circle cx="135" cy="60" r="20" fill="url(#hairPink)" />
                </motion.g>

                {/* Left Arm (Animated Gesture) */}
                <motion.g
                    animate={{ y: [0, -10, 0], rotate: [0, 10, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: "70px 160px" }}
                >
                    <path d="M70 160 C40 150 20 130 30 100" stroke="url(#skinPink)" strokeWidth="14" strokeLinecap="round" fill="none" />
                    <path d="M70 160 C50 155 40 145 45 130" stroke="url(#shirtPink)" strokeWidth="18" strokeLinecap="round" fill="none" />
                    <circle cx="30" cy="100" r="8" fill="url(#skinPink)" />
                </motion.g>

                {/* Right Arm (Static) */}
                <path d="M130 160 C150 180 150 210 140 230" stroke="url(#skinPink)" strokeWidth="14" strokeLinecap="round" fill="none" />
                <path d="M130 160 C150 180 150 200 145 210" stroke="url(#shirtPink)" strokeWidth="18" strokeLinecap="round" fill="none" />
            </g>
        </svg>
    );
};

export default CharacterPinkHair;