import React from 'react';

interface CameraViewProps {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    canvasRef?: React.RefObject<HTMLCanvasElement | null>;
    isLoading?: boolean;
    error?: string | null;
    className?: string;
    onRequestPermission?: () => void;
}

export const CameraView: React.FC<CameraViewProps> = ({
    videoRef,
    canvasRef,
    isLoading = false,
    error = null,
    className = '',
    onRequestPermission,
}) => {
    return (
        <div
            className={`relative w-full h-full overflow-hidden bg-neutral-900 rounded-3xl border border-neutral-800 shadow-2xl flex items-center justify-center ${className}`}
        >
            {/* Mirror-preview camera feed */}
            <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover transform scale-x-[-1]"
                style={{ display: !error && !isLoading ? 'block' : 'none' }}
            />

            {/* MediaPipe hand landmarks canvas overlay */}
            {canvasRef && (
                <canvas
                    ref={canvasRef}
                    className="absolute top-0 left-0 w-full h-full pointer-events-none transform scale-x-[-1]"
                />
            )}

            {/* Loading state indicator */}
            {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900 bg-opacity-80 text-white z-10">
                    <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-sm font-sans tracking-wide text-neutral-300">
                        Connecting to camera device...
                    </p>
                </div>
            )}

            {/* Error state fallback view */}
            {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900 text-white p-6 z-25 text-center">
                    <div className="w-16 h-16 rounded-full bg-red-900/30 flex items-center justify-center border border-red-500/50 mb-4 animate-bounce">
                        <svg
                            className="w-8 h-8 text-red-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold font-sans text-white mb-2">Camera Error</h3>
                    <p className="text-sm text-neutral-400 max-w-sm mb-6 font-sans">{error}</p>
                    {onRequestPermission && (
                        <button
                            onClick={onRequestPermission}
                            className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 active:transform active:scale-95 transition-all text-white font-sans font-semibold rounded-full shadow-lg"
                        >
                            Retry Camera Access
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};
export default CameraView;
