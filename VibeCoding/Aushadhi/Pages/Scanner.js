import React, { useState } from "react";
import { Scan, Medicine } from "@/entities/all";
import { UploadFile, InvokeLLM } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Upload, AlertTriangle, Loader2, RotateCcw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

import MobileCamera from "../components/scanner/MobileCamera";
import MobileScanResults from "../components/scanner/MobileScanResults";

export default function Scanner() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanResults, setScanResults] = useState(null);
  const [error, setError] = useState(null);
  const [processingStep, setProcessingStep] = useState("");

  const handleImageCapture = (imageFile) => {
    setSelectedImage(imageFile);
    setError(null);
    setScanResults(null);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleImageCapture(file);
    }
  };

  const processMedicineImage = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);
    setError(null);
    setProcessingStep("Uploading image...");

    try {
      const { file_url } = await UploadFile({ file: selectedImage });
      
      setProcessingStep("Extracting text from image...");
      
      const ocrResult = await InvokeLLM({
        prompt: `Extract all text visible in this medicine packet/label image. Focus on medicine names, manufacturer, composition, and any other text. Return the extracted text in a clean, structured format.`,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            extracted_text: { type: "string" },
            detected_medicine_names: { type: "array", items: { type: "string" } },
            manufacturer: { type: "string" },
            composition: { type: "string" }
          }
        }
      });

      setProcessingStep("Searching medicine database...");

      const medicines = await Medicine.list();
      
      setProcessingStep("Analyzing for potential matches...");

      const matchingResult = await InvokeLLM({
        prompt: `Given the extracted text from a medicine packet: "${ocrResult.extracted_text}" and detected medicine names: ${JSON.stringify(ocrResult.detected_medicine_names)}, compare this with the following trusted medicine database and find the best matches:

        ${JSON.stringify(medicines, null, 2)}

        Analyze:
        1. Find exact or fuzzy matches for medicine names (brand and generic)
        2. Calculate similarity scores (0-1)
        3. Identify potential counterfeit risks based on:
           - Spelling variations that might be intentional deceptions
           - Close but incorrect brand names
           - Missing or incorrect manufacturer information
        4. Generate warning flags if suspicious

        Return the analysis with match confidence and counterfeit risk assessment.`,
        response_json_schema: {
          type: "object",
          properties: {
            best_match: {
              type: "object",
              properties: {
                medicine_id: { type: "string" },
                brand_name: { type: "string" },
                generic_name: { type: "string" },
                confidence_score: { type: "number" }
              }
            },
            potential_matches: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  medicine_id: { type: "string" },
                  brand_name: { type: "string" },
                  generic_name: { type: "string" },
                  similarity_score: { type: "number" }
                }
              }
            },
            counterfeit_risk: { type: "string", enum: ["low", "medium", "high", "unknown"] },
            warning_flags: { type: "array", items: { type: "string" } },
            analysis_summary: { type: "string" }
          }
        }
      });

      setProcessingStep("Finalizing results...");

      const scanData = {
        image_url: file_url,
        extracted_text: ocrResult.extracted_text,
        detected_name: ocrResult.detected_medicine_names?.[0] || "Unknown",
        match_found: matchingResult.best_match?.confidence_score > 0.7,
        confidence_score: matchingResult.best_match?.confidence_score || 0,
        matched_medicine_id: matchingResult.best_match?.medicine_id,
        potential_matches: matchingResult.potential_matches || [],
        counterfeit_risk: matchingResult.counterfeit_risk || "unknown",
        warning_flags: matchingResult.warning_flags || []
      };

      const savedScan = await Scan.create(scanData);

      setScanResults({
        ...scanData,
        analysis_summary: matchingResult.analysis_summary,
        scan_id: savedScan.id
      });

      setProcessingStep("");

    } catch (err) {
      setError("Failed to process the image. Please try again with a clearer photo.");
      console.error("Processing error:", err);
    }

    setIsProcessing(false);
  };

  const resetScanner = () => {
    setSelectedImage(null);
    setScanResults(null);
    setError(null);
    setProcessingStep("");
  };

  if (scanResults) {
    return (
      <div className="p-4 pb-20">
        <MobileScanResults 
          results={scanResults} 
          imageUrl={selectedImage ? URL.createObjectURL(selectedImage) : null}
          onNewScan={resetScanner}
        />
      </div>
    );
  }

  if (selectedImage && !isProcessing) {
    return (
      <div className="p-4 pb-20">
        <div className="max-w-lg mx-auto space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-slate-800 mb-2">Review Image</h2>
            <p className="text-sm text-slate-600">Make sure the text is clear and readable</p>
          </div>

          <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
            <CardContent className="p-4">
              <img 
                src={URL.createObjectURL(selectedImage)} 
                alt="Captured medicine" 
                className="w-full rounded-lg shadow-md mb-4"
              />
              
              <div className="space-y-3">
                <Button 
                  onClick={processMedicineImage}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-semibold"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  Analyze Medicine
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={resetScanner}
                  className="w-full h-12"
                >
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Retake Photo
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] p-4">
        <div className="max-w-sm mx-auto text-center space-y-6">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center shadow-xl">
            <Loader2 className="w-10 h-10 animate-spin text-white" />
          </div>
          
          <div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Processing Image</h3>
            <p className="text-blue-600 font-medium">{processingStep}</p>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full animate-pulse w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-20">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2">
            Medicine Scanner
          </h2>
          <p className="text-slate-600">
            Scan medicine packets to verify authenticity and detect counterfeits
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <MobileCamera onImageCapture={handleImageCapture} />
        
        {/* Upload Option */}
        <Card className="shadow-xl border-0 bg-gradient-to-br from-green-500/10 to-blue-500/10 backdrop-blur-sm">
          <CardContent className="p-6">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center text-center cursor-pointer"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <Upload className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-lg text-slate-800 mb-2">Upload from Gallery</h3>
              <p className="text-sm text-slate-600">
                Choose a clear photo from your device
              </p>
            </label>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}