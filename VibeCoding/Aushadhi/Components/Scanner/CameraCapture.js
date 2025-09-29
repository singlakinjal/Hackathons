import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Smartphone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function CameraCapture({ onImageCapture }) {
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, // Use back camera on mobile
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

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
      // Stop camera after capture
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }, 'image/jpeg', 0.8);
  };

  React.useEffect(() => {
    if (showCamera) {
      startCamera();
    } else {
      // Stop camera when dialog closes
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }

    // Cleanup function
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [showCamera, stream]);

  return (
    <>
      <Card className="h-80 shadow-xl border-0 bg-gradient-to-br from-blue-500/10 to-green-500/10 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 cursor-pointer group" 
            onClick={() => setShowCamera(true)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-blue-700">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-green-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
              <Camera className="w-6 h-6 text-white" />
            </div>
            Use Camera
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col justify-center items-center text-center space-y-4">
          <Smartphone className="w-16 h-16 text-blue-400 group-hover:text-blue-500 transition-colors duration-200" />
          <div>
            <p className="font-semibold text-slate-800 mb-2">Take Photo</p>
            <p className="text-sm text-slate-600">
              Point camera at medicine packet label for best results
            </p>
          </div>
          <div className="text-xs text-slate-500 bg-blue-50 px-3 py-2 rounded-full">
            Ensure good lighting and clear text visibility
          </div>
        </CardContent>
      </Card>

      <Dialog open={showCamera} onOpenChange={setShowCamera}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-blue-600" />
              Medicine Scanner Camera
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 border-2 border-blue-500/50 rounded-lg pointer-events-none">
                <div className="absolute top-4 left-4 right-4 text-center">
                  <p className="text-white text-sm bg-black/50 rounded px-3 py-1 inline-block">
                    Align medicine packet within the frame
                  </p>
                </div>
              </div>
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowCamera(false)}>
                Cancel
              </Button>
              <Button 
                onClick={capturePhoto} 
                disabled={!stream}
                className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
              >
                Capture Photo
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}