import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileImage, FolderOpen } from "lucide-react";

export default function ImageUpload({ onImageCapture }) {
  const fileInputRef = React.useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (file && (file.type.startsWith('image/'))) {
      onImageCapture(file);
    }
  };

  return (
    <Card className="h-80 shadow-xl border-0 bg-gradient-to-br from-green-500/10 to-blue-500/10 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 cursor-pointer group"
          onClick={() => fileInputRef.current?.click()}>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-green-700">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
            <Upload className="w-6 h-6 text-white" />
          </div>
          Upload Image
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col justify-center items-center text-center space-y-4">
        <FileImage className="w-16 h-16 text-green-400 group-hover:text-green-500 transition-colors duration-200" />
        <div>
          <p className="font-semibold text-slate-800 mb-2">Choose from Gallery</p>
          <p className="text-sm text-slate-600">
            Select a clear photo of medicine packet from your device
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 bg-green-50 px-3 py-2 rounded-full">
          <FolderOpen className="w-4 h-4" />
          JPG, PNG, WebP supported
        </div>
      </CardContent>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </Card>
  );
}