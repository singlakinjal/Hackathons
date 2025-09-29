import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Shield,
  ExternalLink
} from "lucide-react";

export default function RecentScans({ scans }) {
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

  const recentScans = scans.slice(0, 10);

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-600" />
          Recent Scans ({recentScans.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {recentScans.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Shield className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>No scans yet. Start by scanning your first medicine!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentScans.map((scan) => (
              <div key={scan.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors duration-200">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="font-medium text-slate-800">
                      {scan.detected_name || "Unknown Medicine"}
                    </p>
                    <Badge className={getRiskColor(scan.counterfeit_risk)}>
                      {getRiskIcon(scan.counterfeit_risk)}
                      {scan.counterfeit_risk}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-600">
                    <span>{format(new Date(scan.created_date), "MMM d, yyyy 'at' h:mm a")}</span>
                    {scan.match_found && (
                      <span className="text-green-600 font-medium">
                        {(scan.confidence_score * 100).toFixed(0)}% match
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {scan.image_url && (
                    <a 
                      href={scan.image_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}