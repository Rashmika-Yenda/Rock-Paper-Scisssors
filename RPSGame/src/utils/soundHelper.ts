let isMuted = false;

// Audio context initialization helper (web audio context must be client-tap gesture initialized)
let audioCtx: AudioContext | null = null;

const getAudioContext = (): AudioContext => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
};

export const toggleMute = (): boolean => {
    isMuted = !isMuted;
    return isMuted;
};

export const getMuteStatus = (): boolean => {
    return isMuted;
};

export const playSound = (type: 'click' | 'countdown' | 'win' | 'loss' | 'reward') => {
    if (isMuted) return;

    try {
        const ctx = getAudioContext();
        const now = ctx.currentTime;

        switch (type) {
            case 'click': {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.type = 'sine';
                osc.frequency.setValueAtTime(600, now);
                osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);

                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

                osc.start(now);
                osc.stop(now + 0.1);
                break;
            }
            case 'countdown': {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(300, now);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

                osc.start(now);
                osc.stop(now + 0.08);
                break;
            }
            case 'win': {
                const playTone = (freq: number, start: number, duration: number) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);

                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, start);
                    gain.gain.setValueAtTime(0.1, start);
                    gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

                    osc.start(start);
                    osc.stop(start + duration);
                };

                // Arpeggio: C4 (261.63), E4 (329.63), G4 (392.00), C5 (523.25)
                playTone(261.63, now, 0.15);
                playTone(329.63, now + 0.12, 0.15);
                playTone(392.00, now + 0.24, 0.15);
                playTone(523.25, now + 0.36, 0.3);
                break;
            }
            case 'loss': {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(300, now);
                osc.frequency.linearRampToValueAtTime(80, now + 0.5);

                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

                osc.start(now);
                osc.stop(now + 0.5);
                break;
            }
            case 'reward': {
                const playTone = (freq: number, start: number, duration: number) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);

                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, start);
                    gain.gain.setValueAtTime(0.08, start);
                    gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

                    osc.start(start);
                    osc.stop(start + duration);
                };

                // Happy celebratory sound
                const root = 440; // A4
                playTone(root, now, 0.1);
                playTone(root * 1.25, now + 0.08, 0.1); // C#5
                playTone(root * 1.5, now + 0.16, 0.1);  // E5
                playTone(root * 2.0, now + 0.24, 0.4);  // A5
                break;
            }
        }
    } catch (e) {
        console.warn('Web Audio API not supported or suspended by browser guidelines:', e);
    }
};
