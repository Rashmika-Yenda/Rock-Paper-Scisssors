class AudioManager {
    private static instance: AudioManager | null = null;
    private ctx: AudioContext | null = null;
    private isMuted: boolean = false;

    private constructor() { }

    public static getInstance(): AudioManager {
        if (!AudioManager.instance) {
            AudioManager.instance = new AudioManager();
        }
        return AudioManager.instance;
    }

    private initCtx() {
        if (!this.ctx) {
            try {
                const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                this.ctx = new AudioContextClass();
            } catch (e) {
                console.warn('Web Audio API not supported in this browser environment:', e);
            }
        }
        // Resume audio context if suspended (browser security limits auto-play before interaction)
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch((e) => console.warn('AudioContext resume failed:', e));
        }
    }

    public setMuted(muted: boolean) {
        this.isMuted = muted;
    }

    public getMuted(): boolean {
        return this.isMuted;
    }

    private createOscillator(
        freq: number,
        type: OscillatorType,
        durationMs: number,
        gainStart: number = 0.1
    ) {
        this.initCtx();
        if (!this.ctx || this.isMuted) return;

        try {
            const osc = this.ctx.createOscillator();
            const gainNode = this.ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

            gainNode.gain.setValueAtTime(gainStart, this.ctx.currentTime);
            // Exponential decay
            gainNode.gain.exponentialRampToValueAtTime(
                0.001,
                this.ctx.currentTime + durationMs / 1000
            );

            osc.connect(gainNode);
            gainNode.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + durationMs / 1000);
        } catch (e) {
            console.warn('Oscillator playback failed:', e);
        }
    }

    public playClick() {
        this.createOscillator(600, 'triangle', 80, 0.15);
    }

    public playTick() {
        this.createOscillator(800, 'sine', 120, 0.15);
    }

    public playGo() {
        this.createOscillator(1200, 'sine', 350, 0.2);
    }

    public playDraw() {
        // Play dual detuned notes
        this.createOscillator(440, 'triangle', 180, 0.15);
        setTimeout(() => {
            this.createOscillator(440, 'triangle', 180, 0.15);
        }, 120);
    }

    public playVictory() {
        // Play quick ascending arpeggio chime
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        notes.forEach((freq, idx) => {
            setTimeout(() => {
                this.createOscillator(freq, 'sine', 200, 0.15);
            }, idx * 100);
        });
    }

    public playLoss() {
        // Descending frequency slide
        this.initCtx();
        if (!this.ctx || this.isMuted) return;

        try {
            const osc = this.ctx.createOscillator();
            const gainNode = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(300, this.ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(120, this.ctx.currentTime + 0.6);

            gainNode.gain.setValueAtTime(0.08, this.ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

            osc.connect(gainNode);
            gainNode.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.6);
        } catch (e) {
            console.warn('Loss audio effect failed:', e);
        }
    }
}

export default AudioManager;
