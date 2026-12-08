import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraStatus = 'initializing' | 'active' | 'paused' | 'denied' | 'unavailable';

export interface UseMirrorCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  errorMessage: string | null;
  isMirrored: boolean;
  brightness: number;
  toggleMirrorFlip: () => void;
  togglePrivacyShutter: () => void;
  setBrightness: (value: number) => void;
  retryCamera: () => void;
}

/**
 * Manages live webcam capture to simulate a real two-way dielectric smart mirror.
 * Includes privacy shutter controls and optical brightness calibration.
 */
export function useMirrorCamera(): UseMirrorCameraReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraStatus>('initializing');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Real mirrors horizontally invert your reflection; default to true
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  // Optical luminance multiplier (0.75 to 1.35) to compensate for dim rooms
  const [brightness, setBrightness] = useState<number>(1.0);

  /**
   * Stops all active media tracks so the hardware camera LED turns off cleanly.
   */
  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  /**
   * Requests front-facing HD camera access and binds the stream to the video element.
   */
  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('unavailable');
      setErrorMessage('Camera API unavailable in this browser context (requires HTTPS or localhost).');
      return;
    }

    setStatus('initializing');
    setErrorMessage(null);
    stopStream();

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false, // Audio is handled separately by Web Speech API
      });

      streamRef.current = mediaStream;

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }

      setStatus('active');
    } catch (err) {
      const error = err as DOMException;
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setStatus('denied');
        setErrorMessage('Camera permission denied. Enable camera access or use Optical Simulation Mode.');
      } else {
        setStatus('unavailable');
        setErrorMessage('No webcam detected. Running in simulated ambient glass mode.');
      }
    }
  }, [stopStream]);

  // Boot camera automatically on mount and release hardware on unmount
  useEffect(() => {
    startCamera();
    return () => {
      stopStream();
    };
  }, [startCamera, stopStream]);

  const toggleMirrorFlip = useCallback(() => {
    setIsMirrored((prev) => !prev);
  }, []);

  /**
   * Privacy shutter: pauses video feed and turns off the webcam hardware sensor.
   */
  const togglePrivacyShutter = useCallback(() => {
    if (status === 'active') {
      stopStream();
      setStatus('paused');
    } else {
      startCamera();
    }
  }, [status, startCamera, stopStream]);

  return {
    videoRef,
    status,
    errorMessage,
    isMirrored,
    brightness,
    toggleMirrorFlip,
    togglePrivacyShutter,
    setBrightness,
    retryCamera: startCamera,
  };
}