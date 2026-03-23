import React from 'react';
import { motion } from 'framer-motion';

const FloatingBubble = ({ icon: Icon, delay = 0, size = 'md', className = '' }) => {
    const sizeClasses = {
        sm: 'w-16 h-16',
        md: 'w-24 h-24',
        lg: 'w-32 h-32'
    };

    const iconSizes = {
        sm: 'w-8 h-8',
        md: 'w-12 h-12',
        lg: 'w-16 h-16'
    };

    return (
        <motion.div
            className={`absolute rounded-full flex items-center justify-center backdrop-blur-md bg-white/10 border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.1)] overflow-hidden will-change-transform ${sizeClasses[size]} ${className}`}
            animate={{
                y: [0, -20, 0],
                x: [0, 10, 0],
            }}
            transition={{
                duration: 5 + Math.random() * 3,
                repeat: Infinity,
                ease: "easeInOut",
                delay: delay
            }}
        >
            {/* Subtle inner glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-50 rounded-full" />

            <motion.div
                animate={{ rotate: 360 }}
                transition={{
                    duration: 20 + Math.random() * 10,
                    repeat: Infinity,
                    ease: "linear"
                }}
                className="relative z-10"
            >
                <Icon className={iconSizes[size]} />
            </motion.div>
        </motion.div>
    );
};

export default FloatingBubble;