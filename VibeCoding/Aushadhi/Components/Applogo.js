import React, { useState, useEffect } from "react";
import { GenerateImage } from "@/integrations/Core";
import { Shield } from "lucide-react";

export default function AppLogo({ size = "w-10 h-10" }) {
  const [logoUrl, setLogoUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    generateLogo();
  }, []);

  const generateLogo = async () => {
    try {
      const result = await GenerateImage({
        prompt: `Create a modern, professional logo for "Aushadhi-OCR" medicine verification app. The logo should be:
        - Clean and minimal design
        - Medical/pharmaceutical theme with blue and green gradient colors
        - Include elements like: medicine capsule/pill, shield for security, scanner/camera elements
        - Professional healthcare appearance
        - Circular or rounded square format
        - High contrast, works well on white background
        - Modern flat design style
        - The text "OCR" subtly integrated into the design
        - Trustworthy and reliable appearance suitable for medical app
        - Vector-style illustration with smooth gradients`
      });
      
      if (result.url) {
        setLogoUrl(result.url);
      }
    } catch (error) {
      console.error("Failed to generate logo:", error);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className={`${size} bg-gradient-to-br from-blue-500 to-green-500 rounded-xl flex items-center justify-center shadow-lg animate-pulse`}>
        <Shield className="w-6 h-6 text-white opacity-70" />
      </div>
    );
  }

  if (logoUrl) {
    return (
      <img 
        src={logoUrl} 
        alt="Aushadhi-OCR Logo" 
        className={`${size} rounded-xl shadow-lg object-cover`}
      />
    );
  }

  // Fallback if logo generation fails
  return (
    <div className={`${size} bg-gradient-to-br from-blue-500 to-green-500 rounded-xl flex items-center justify-center shadow-lg`}>
      <Shield className="w-6 h-6 text-white" />
    </div>
  );
}