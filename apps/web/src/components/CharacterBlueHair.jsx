import React from 'react';
import { motion } from 'framer-motion';

const CharacterBlueHair = ({ className = "w-64 h-64" }) => {
    return (
        <svg viewBox="0 0 200 250" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="skinBlue" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFD1B3" />
                    <stop offset="100%" stopColor="#E5A985" />
                </linearGradient>
                <linearGradient id="hairBlue" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="100%" stopColor="#2563EB" />
                </linearGradient>
                <linearGradient id="shirtBlue" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F3F4F6" />
                    <stop offset="100%" stopColor="#D1D5DB" />
                </linearGradient>
            </defs>

            <motion.g
                animate={{ rotate: [-2, 2, -2] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "100px 200px" }}
            >
                {/* Body/Shirt */}
                <path d="M60 150 C60 120 140 120 140 150 L150 250 L50 250 Z" fill="url(#shirtBlue)" rx="20" />

                {/* Neck */}
                <rect x="90" y="110" width="20" height="20" fill="url(#skinBlue)" />

                {/* Head */}
                <circle cx="100" cy="80" r="40" fill="url(#skinBlue)" />

                {/* Face Details */}
                <circle cx="85" cy="80" r="4" fill="#374151" />
                <circle cx="115" cy="80" r="4" fill="#374151" />
                <path d="M90 95 Q100 105 110 95" stroke="#374151" strokeWidth="3" strokeLinecap="round" fill="none" />
                <circle cx="75" cy="90" r="6" fill="#FF9D9D" opacity="0.5" />
                <circle cx="125" cy="90" r="6" fill="#FF9D9D" opacity="0.5" />

                {/* Hair */}
                <path d="M50 80 C50 30 150 30 150 80 C150 100 130 110 120 90 C110 70 90 70 80 90 C70 110 50 100 50 80 Z" fill="url(#hairBlue)" />
                <path d="M60 50 Q100 20 140 50" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.5" />

                {/* Left Arm (Static) */}
                <path d="M60 150 C40 170 40 200 50 220" stroke="url(#skinBlue)" strokeWidth="16" strokeLinecap="round" fill="none" />
                <path d="M60 150 C40 170 40 190 45 200" stroke="url(#shirtBlue)" strokeWidth="20" strokeLinecap="round" fill="none" />

                {/* Right Arm (Animated Reaching) */}
                <motion.g
                    animate={{ rotate: [0, -20, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: "140px 150px" }}
                >
                    <path d="M140 150 C170 140 190 120 180 90" stroke="url(#skinBlue)" strokeWidth="16" strokeLinecap="round" fill="none" />
                    <path d="M140 150 C160 145 170 135 165 120" stroke="url(#shirtBlue)" strokeWidth="20" strokeLinecap="round" fill="none" />
                    {/* Hand */}
                    <circle cx="180" cy="90" r="10" fill="url(#skinBlue)" />
                </motion.g>
            </motion.g>
        </svg>
    );
};

export default CharacterBlueHair;