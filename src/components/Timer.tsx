import { useState, useEffect, useRef } from 'react';
import { playNotificationSound } from '../utils/sound';

type TimerMode = 'countdown' | 'stopwatch';

export default function Timer() {
    const [mode, setMode] = useState<TimerMode>('countdown');
    const [timeLeft, setTimeLeft] = useState(25 * 60); // Default 25m
    const [isActive, setIsActive] = useState(false);
    const [initialTime, setInitialTime] = useState(25 * 60); // For progress calc

    // Stopwatch state
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState('');

    const intervalRef = useRef<number | null>(null);

    useEffect(() => {
        if (isActive) {
            intervalRef.current = window.setInterval(() => {
                if (mode === 'countdown') {
                    setTimeLeft((prev) => {
                        if (prev <= 1) {
                            clearInterval(intervalRef.current!);
                            setIsActive(false);
                            playNotificationSound();
                            return 0;
                        }
                        return prev - 1;
                    });
                } else {
                    setElapsedTime((prev) => prev + 1);
                }
            }, 1000);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isActive, mode]);

    const toggleTimer = () => setIsActive(!isActive);

    const resetTimer = () => {
        setIsActive(false);
        if (mode === 'countdown') {
            setTimeLeft(initialTime);
        } else {
            setElapsedTime(0);
        }
    };

    const setPreset = (minutes: number) => {
        setIsActive(false);
        setInitialTime(minutes * 60);
        setTimeLeft(minutes * 60);
        setMode('countdown');
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handleTimerClick = () => {
        if (mode === 'stopwatch') return;

        if (isActive) {
            setIsActive(false);
        }
        setIsEditing(true);
        const m = Math.floor(timeLeft / 60);
        const s = timeLeft % 60;
        setEditValue(s === 0 ? m.toString() : `${m}:${s.toString().padStart(2, '0')}`);
    };

    const handleInputBlur = () => {
        setIsEditing(false);
        parseAndSetTime(editValue);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            setIsEditing(false);
            parseAndSetTime(editValue);
        }
    };

    const parseAndSetTime = (val: string) => {
        const match = val.match(/^(\d+)(?::([0-5]?\d))?$/);
        if (match) {
            const minutes = parseInt(match[1], 10);
            const seconds = match[2] ? parseInt(match[2], 10) : 0;
            const totalSeconds = (minutes * 60) + seconds;

            if (totalSeconds > 0) {
                setInitialTime(totalSeconds);
                setTimeLeft(totalSeconds);
            }
        }
    };

    const progress = mode === 'countdown'
        ? (timeLeft / initialTime) * 100
        : 100; // Stopwatch always full or maybe pulsing?

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
            {/* Mode Switcher */}
            <div className="glass-panel" style={{ display: 'flex', padding: '0.25rem', borderRadius: 'var(--radius-full)' }}>
                <button
                    onClick={() => { setMode('countdown'); setIsActive(false); }}
                    className="btn-ghost"
                    style={{
                        padding: '0.4rem 1.25rem',
                        background: mode === 'countdown' ? 'var(--bg-surface-hover)' : 'transparent',
                        fontWeight: mode === 'countdown' ? 600 : 400,
                        color: mode === 'countdown' ? 'var(--text-main)' : 'var(--text-muted)',
                        boxShadow: mode === 'countdown' ? 'var(--shadow-sm)' : 'none'
                    }}
                >
                    Timer
                </button>
                <button
                    onClick={() => { setMode('stopwatch'); setIsActive(false); }}
                    className="btn-ghost"
                    style={{
                        padding: '0.4rem 1.25rem',
                        background: mode === 'stopwatch' ? 'var(--bg-surface-hover)' : 'transparent',
                        fontWeight: mode === 'stopwatch' ? 600 : 400,
                        color: mode === 'stopwatch' ? 'var(--text-main)' : 'var(--text-muted)',
                        boxShadow: mode === 'stopwatch' ? 'var(--shadow-sm)' : 'none'
                    }}
                >
                    Stopwatch
                </button>
            </div>

            {/* Timer Display */}
            <div style={{ position: 'relative', width: '280px', height: '280px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                {/* SVG Ring */}
                <svg width="280" height="280" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                    {/* Track */}
                    <circle
                        cx="140"
                        cy="140"
                        r="135"
                        fill="transparent"
                        stroke="var(--border-color)"
                        strokeWidth="2"
                    />
                    {/* Progress */}
                    <circle
                        cx="140"
                        cy="140"
                        r="135"
                        fill="transparent"
                        stroke={mode === 'countdown' ? 'var(--primary)' : 'var(--text-main)'}
                        strokeWidth="4"
                        strokeDasharray={2 * Math.PI * 135}
                        strokeDashoffset={2 * Math.PI * 135 * (1 - progress / 100)}
                        strokeLinecap="round"
                        style={{
                            transition: 'stroke-dashoffset 1s linear, stroke 0.3s ease',
                            filter: 'drop-shadow(0 0 4px var(--primary-glow))'
                        }}
                    />
                </svg>

                {isEditing ? (
                    <input
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={handleInputBlur}
                        onKeyDown={handleKeyDown}
                        style={{
                            fontSize: '4.5rem',
                            fontWeight: 300,
                            fontFamily: 'var(--font-mono)',
                            letterSpacing: '-2px',
                            zIndex: 10,
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--primary)',
                            textAlign: 'center',
                            width: '80%',
                            outline: 'none'
                        }}
                        placeholder="25"
                    />
                ) : (
                    <div
                        onClick={handleTimerClick}
                        style={{
                            fontSize: '4.5rem',
                            fontWeight: 300,
                            fontVariantNumeric: 'tabular-nums',
                            fontFamily: 'var(--font-mono)',
                            letterSpacing: '-2px',
                            zIndex: 1,
                            cursor: mode === 'countdown' ? 'pointer' : 'default',
                            userSelect: 'none'
                        }}
                        title={mode === 'countdown' ? "Click to edit time" : ""}
                    >
                        {formatTime(mode === 'countdown' ? timeLeft : elapsedTime)}
                    </div>
                )}
            </div>
            {/* Controls */}
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <button
                    className="icon-btn"
                    onClick={resetTimer}
                    title="Reset"
                    style={{ padding: '0.8rem', background: 'var(--bg-surface)' }}
                >
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                </button>

                <button
                    className="btn-primary"
                    onClick={toggleTimer}
                    style={{ minWidth: '140px', fontSize: '1.1rem', height: '56px' }}
                >
                    {isActive ? 'Pause' : 'Start Focus'}
                </button>
            </div>

            {/* Presets (Only for Countdown) */}
            {mode === 'countdown' && (
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '-0.5rem' }}>
                    {[5, 15, 25, 45, 60].map(min => (
                        <button
                            key={min}
                            onClick={() => setPreset(min)}
                            style={{
                                padding: '0.4rem 1rem',
                                border: '1px solid transparent',
                                background: initialTime === min * 60 ? 'var(--bg-surface-hover)' : 'transparent',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '0.9rem',
                                color: initialTime === min * 60 ? 'var(--text-main)' : 'var(--text-muted)',
                                fontWeight: initialTime === min * 60 ? 600 : 400,
                                transition: 'all 0.2s'
                            }}
                        >
                            {min}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
