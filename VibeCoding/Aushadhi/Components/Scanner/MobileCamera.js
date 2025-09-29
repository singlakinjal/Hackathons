import React, { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Zap } from "lucide-react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

export default function MobileCamera({ onImageCapture }) {
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          setIsReady(true);
        };
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Unable to access camera. Please check permissions.");
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || !isReady) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    canvas.toBlob((blob) => {
      const file = new File([blob], `medicine-${Date.now()}.jpg`, { type: 'image/jpeg' });
      onImageCapture(file);
      setShowCamera(false);
      // Cleanup after capture
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
      setIsReady(false);
    }, 'image/jpeg', 0.8);
  };

  React.useEffect(() => {
    if (showCamera) {
      startCamera();
    } else {
      // Cleanup when camera is closed
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
      setIsReady(false);
    }

    // Cleanup function for component unmount
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [showCamera, stream]);

  return (
    <>
      <Card className="shadow-xl border-0 bg-gradient-to-br from-blue-500/10 to-green-500/10 backdrop-blur-sm overflow-hidden">
        <CardContent className="p-6">
          <Button
            onClick={() => setShowCamera(true)}
            className="w-full h-32 bg-gradient-to-br from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white rounded-2xl shadow-xl transform hover:scale-[1.02] transition-all duration-200"
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Camera className="w-8 h-8" />
              </div>
              <div>
                <p className="font-semibold text-lg">Take Photo</p>
                <p className="text-sm opacity-90">Use camera to scan medicine</p>
              </div>
            </div>
          </Button>
        </CardContent>
      </Card>

      <Dialog open={showCamera} onOpenChange={setShowCamera}>
        <DialogContent className="p-0 max-w-full h-screen bg-black border-0">
          <div className="relative h-full flex flex-col">
            {/* Camera View */}
            <div className="flex-1 relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              
              {/* Overlay Guide */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-80 h-60 border-2 border-white/70 rounded-lg bg-transparent">
                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                    <p className="text-white text-sm bg-black/50 rounded px-3 py-1">
                      Align medicine packet here
                    </p>
                  </div>
                </div>
              </div>

              {/* Top Controls */}
              <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
                <Button
                  variant="ghost"
                  onClick={() => setShowCamera(false)}
                  className="text-white hover:bg-white/20 rounded-full w-10 h-10 p-0"
                >
                  ×
                </Button>
                <div className="flex items-center gap-2 bg-black/50 rounded-full px-3 py-1">
                  <Zap className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Auto</span>
                </div>
              </div>

              {/* Loading Indicator */}
              {!isReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="text-white text-center">
                    <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-sm">Starting camera...</p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="bg-black/80 p-6 flex justify-center">
              <Button
                onClick={capturePhoto}
                disabled={!isReady}
                className="w-20 h-20 rounded-full bg-white hover:bg-gray-100 text-black disabled:opacity-50"
              >
                <div className="w-16 h-16 border-4 border-black rounded-full flex items-center justify-center">
                  <div className="w-12 h-12 bg-black rounded-full"></div>
                </div>
              </Button>
            </div>
          </div>
          
          <canvas ref={canvasRef} className="hidden" />
        </DialogContent>
      </Dialog>
    </>
  );
}