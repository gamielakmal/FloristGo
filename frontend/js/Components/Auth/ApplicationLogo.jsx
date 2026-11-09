import React from 'react';

export default function ApplicationLogo(props) {
    return (
        <div className="flex items-center gap-2" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <img 
                src="/images/icons/logo.png" 
                alt="FloristGo Logo" 
                style={{ width: '36px', height: '36px', objectFit: 'contain' }}
                onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.nextElementSibling) {
                        e.currentTarget.nextElementSibling.style.display = 'block';
                    }
                }}
            />
            <svg 
                style={{ display: 'none', width: '32px', height: '32px', color: '#e91e63' }}
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            >
                <path d="M12 2a4 4 0 0 0-4 4c0 2 2 4 4 6 2-2 4-4 4-6a4 4 0 0 0-4-4z"/>
                <path d="M12 12c-2 2-4 4-4 6a4 4 0 0 0 8 0c0-2-2-4-4-6z"/>
                <path d="M12 12c-2-2-4-2-6-4a4 4 0 0 0 0 8c2 0 4-2 6-4z"/>
                <path d="M12 12c2-2 4-2 6-4a4 4 0 0 0 0 8c-2 0-4-2-6-4z"/>
                <circle cx="12" cy="12" r="2" fill="currentColor"/>
            </svg>
            <span style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: '1.25rem', color: '#e91e63' }}>
                Florist<span style={{ color: '#242226' }}>Go</span>
            </span>
        </div>
    );
}
