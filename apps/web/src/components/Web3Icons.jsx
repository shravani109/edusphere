import React from 'react';

export const BlockchainServer = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="serverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            <linearGradient id="serverTop" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
        </defs>
        <g transform="translate(10, 10)">
            {/* Bottom Server */}
            <path d="M0 60 L40 80 L80 60 L80 70 L40 90 L0 70 Z" fill="url(#serverGrad)" />
            <path d="M0 60 L40 80 L80 60 L40 40 Z" fill="url(#serverTop)" />
            {/* Middle Server */}
            <path d="M0 40 L40 60 L80 40 L80 50 L40 70 L0 50 Z" fill="url(#serverGrad)" />
            <path d="M0 40 L40 60 L80 40 L40 20 Z" fill="url(#serverTop)" />
            {/* Top Server */}
            <path d="M0 20 L40 40 L80 20 L80 30 L40 50 L0 30 Z" fill="url(#serverGrad)" />
            <path d="M0 20 L40 40 L80 20 L40 0 Z" fill="url(#serverTop)" />

            {/* Lights */}
            <circle cx="20" cy="30" r="2" fill="#34D399" />
            <circle cx="20" cy="50" r="2" fill="#34D399" />
            <circle cx="20" cy="70" r="2" fill="#F87171" />
        </g>
    </svg>
);

export const DigitalToken = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="tokenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="url(#tokenGrad)" />
        <circle cx="50" cy="50" r="30" fill="#ffffff" fillOpacity="0.2" />
        <path d="M50 20 L50 80 M20 50 L80 50 M30 30 L70 70 M30 70 L70 30" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.5" />
        <circle cx="50" cy="50" r="15" fill="#ffffff" />
        <circle cx="50" cy="50" r="5" fill="url(#tokenGrad)" />
    </svg>
);

export const CryptoCoin = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="coinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#FCD34D" />
            </linearGradient>
            <linearGradient id="coinInner" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="45" fill="url(#coinGrad)" />
        <circle cx="50" cy="50" r="35" fill="url(#coinInner)" />
        <path d="M45 30 L60 30 C65 30 65 40 60 40 L45 40 Z" fill="#ffffff" />
        <path d="M45 40 L65 40 C70 40 70 55 65 55 L45 55 Z" fill="#ffffff" />
        <rect x="40" y="25" width="5" height="40" fill="#ffffff" />
        <rect x="50" y="20" width="4" height="50" fill="#ffffff" />
        <rect x="58" y="20" width="4" height="50" fill="#ffffff" />
    </svg>
);

export const SecurityLock = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="lockGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
        </defs>
        <path d="M30 45 V35 C30 20 70 20 70 35 V45" stroke="#D1D5DB" strokeWidth="10" strokeLinecap="round" />
        <rect x="20" y="45" width="60" height="45" rx="10" fill="url(#lockGrad)" />
        <circle cx="50" cy="60" r="8" fill="#ffffff" />
        <path d="M48 65 L46 75 H54 L52 65 Z" fill="#ffffff" />
        <path d="M25 50 L35 60 L25 70" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.3" fill="none" />
        <path d="M75 50 L65 60 L75 70" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.3" fill="none" />
    </svg>
);