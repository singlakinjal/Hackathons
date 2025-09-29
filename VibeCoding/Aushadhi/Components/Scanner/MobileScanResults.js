import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Shield, 
  RotateCcw,
  TrendingUp,
  Award
} from "lucide-react";

export default function MobileScanResults({ results, imageUrl, onNewScan }) {
  const getRiskColor = (risk) => {
    switch (risk) {
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskIcon = (risk) => {
    switch (risk) {
      case 'low': return <CheckCircle className="w-5 h-5" />;
      case 'medium': return <AlertTriangle className="w-5 h-5" />;
      case 'high': return <XCircle className="w-5 h-5" />;
      default: return <Shield className="w-5 h-5" />;
    }
  };

  const getConfidenceColor = (score) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {/* Main Result Card */}
      <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold text-slate-800">Scan Result</CardTitle>
            <Badge className={`${getRiskColor(results.counterfeit_risk)} text-xs font-semibold`}>
              {getRiskIcon(results.counterfeit_risk)}
              {results.counterfeit_risk.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Image Preview */}
          {imageUrl && (
            <div className="relative">
              <img 
                src={imageUrl} 
                alt="Scanned medicine" 
                className="w-full h-48 object-cover rounded-xl shadow-md"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl"></div>
            </div>
          )}

          {/* Detection Info */}
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">Detected Medicine</p>
              <p className="font-semibold text-lg text-slate-800">{results.detected_name}</p>
            </div>

            {results.match_found && (
              <div>
                <p className="text-sm font-medium text-slate-600 mb-2">Match Confidence</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-1000 ${
                        results.confidence_score >= 0.8 ? 'bg-gradient-to-r from-green-400 to-green-600' :
                        results.confidence_score >= 0.6 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 
                        'bg-gradient-to-r from-red-400 to-red-600'
                      }`}
                      style={{ width: `${results.confidence_score * 100}%` }}
                    />
                  </div>
                  <span className={`font-bold text-lg ${getConfidenceColor(results.confidence_score)}`}>
                    {(results.confidence_score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Analysis Summary */}
      <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" />
            Analysis Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-700 leading-relaxed">{results.analysis_summary}</p>
        </CardContent>
      </Card>

      {/* Warning Flags */}
      {results.warning_flags && results.warning_flags.length > 0 && (
        <Alert variant="destructive" className="border-red-200 bg-red-50/80">
          <AlertTriangle className="h-5 w-5" />
          <AlertDescription>
            <div className="space-y-2 mt-2">
              <p className="font-semibold">Warning Flags Detected:</p>
              <ul className="space-y-1">
                {results.warning_flags.map((flag, index) => (
                  <li key={index} className="text-sm flex items-start gap-2">
                    <span className="text-red-500 font-bold">•</span>
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Potential Matches */}
      {results.potential_matches && results.potential_matches.length > 0 && (
        <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-600" />
              Similar Medicines
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {results.potential_matches.slice(0, 3).map((match, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800 text-sm">{match.brand_name}</p>
                    <p className="text-xs text-slate-600">{match.generic_name}</p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getConfidenceColor(match.similarity_score)} border-current`}
                  >
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {(match.similarity_score * 100).toFixed(0)}%
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Button */}
      <div className="pt-4">
        <Button 
          onClick={onNewScan}
          className="w-full h-14 bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-semibold rounded-2xl shadow-xl"
        >
          <RotateCcw className="w-5 h-5 mr-2" />
          Scan Another Medicine
        </Button>
      </div>
    </div>
  );
}