export const playNotificationSound = () => {
    try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;

        const ctx = new AudioContext();

        // Helper to play a single note with a nice envelope
        const playNote = (freq: number, startTime: number, duration: number) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = 'sine'; // Sine is soft and pure
            osc.frequency.setValueAtTime(freq, startTime);

            // Envelope logic for a 'bell' like sound
            // Attack
            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
            // Decay/Release
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

            osc.start(startTime);
            osc.stop(startTime + duration);
        };

        const now = ctx.currentTime;

        // Play a gentle major 7th arpeggio
        playNote(523.25, now + 0.0, 1.5); // C5
        playNote(659.25, now + 0.2, 1.5); // E5
        playNote(783.99, now + 0.4, 1.5); // G5 
        playNote(987.77, now + 0.6, 2.5); // B5 (Major 7th feels resolved yet open)
        playNote(1046.50, now + 0.8, 3.0); // C6

    } catch (error) {
        console.error('Audio play failed', error);
    }
};
