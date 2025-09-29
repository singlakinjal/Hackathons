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
  Scan,
  ArrowRight,
  RefreshCw
} from "lucide-react";

export default function ScanResults({ results, imageUrl, onNewScan }) {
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
      case 'low': return <CheckCircle className="w-4 h-4" />;
      case 'medium': return <AlertTriangle className="w-4 h-4" />;
      case 'high': return <XCircle className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  const getConfidenceColor = (score) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Main Results Card */}
      <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scan className="w-5 h-5 text-blue-600" />
              Scan Results
            </div>
            <Badge className={getRiskColor(results.counterfeit_risk)}>
              {getRiskIcon(results.counterfeit_risk)}
              {results.counterfeit_risk.toUpperCase()} RISK
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Image */}
            <div>
              {imageUrl && (
                <img 
                  src={imageUrl} 
                  alt="Scanned medicine" 
                  className="w-full rounded-lg shadow-md"
                />
              )}
            </div>

            {/* Analysis Summary */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg text-slate-800 mb-2">Analysis Summary</h3>
                <p className="text-slate-600">{results.analysis_summary}</p>
              </div>

              <div>
                <h4 className="font-medium text-slate-800 mb-2">Detected Text</h4>
                <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-700">
                  "{results.detected_name}"
                </div>
              </div>

              {results.match_found && (
                <div>
                  <h4 className="font-medium text-slate-800 mb-2">Match Confidence</h4>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          results.confidence_score >= 0.8 ? 'bg-green-500' :
                          results.confidence_score >= 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${results.confidence_score * 100}%` }}
                      />
                    </div>
                    <span className={`font-semibold ${getConfidenceColor(results.confidence_score)}`}>
                      {(results.confidence_score * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Warning Flags */}
      {results.warning_flags && results.warning_flags.length > 0 && (
        <Card className="shadow-lg border-red-200 bg-red-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-5 h-5" />
              Warning Flags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {results.warning_flags.map((flag, index) => (
                <li key={index} className="flex items-start gap-2 text-red-700">
                  <ArrowRight className="w-4 h-4 mt-0.5 text-red-500" />
                  <span className="text-sm">{flag}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Potential Matches */}
      {results.potential_matches && results.potential_matches.length > 0 && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Potential Matches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {results.potential_matches.slice(0, 5).map((match, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800">{match.brand_name}</p>
                    <p className="text-sm text-slate-600">{match.generic_name}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className={getConfidenceColor(match.similarity_score)}>
                      {(match.similarity_score * 100).toFixed(0)}% match
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center">
        <Button 
          onClick={onNewScan}
          className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Scan Another
        </Button>
      </div>
    </div>
  );
}