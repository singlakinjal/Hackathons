import React, { useState, useEffect } from "react";
import { Scan, Medicine } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Shield,
  Camera,
  Clock,
  TrendingUp,
  Award
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Dashboard() {
  const [scans, setScans] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [scansData, medicinesData] = await Promise.all([
        Scan.list('-created_date'),
        Medicine.list()
      ]);
      setScans(scansData);
      setMedicines(medicinesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
    setIsLoading(false);
  };

  const getStats = () => {
    const totalScans = scans.length;
    const highRiskScans = scans.filter(scan => scan.counterfeit_risk === 'high').length;
    const verifiedMatches = scans.filter(scan => scan.match_found && scan.confidence_score > 0.8).length;
    const recentScans = scans.filter(scan => {
      const scanDate = new Date(scan.created_date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return scanDate > weekAgo;
    }).length;

    return { totalScans, highRiskScans, verifiedMatches, recentScans };
  };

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
      case 'high': return <Shield className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  const stats = getStats();

  if (isLoading) {
    return (
      <div className="p-4 pb-20">
        <div className="max-w-lg mx-auto space-y-4">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-48 mx-auto mb-8"></div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-20">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2">
            Dashboard
          </h1>
          <p className="text-slate-600 text-sm">Monitor your medicine verification activity</p>
        </div>

        {/* Quick Action */}
        <Link to={createPageUrl("Scanner")}>
          <Button className="w-full h-14 bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-semibold rounded-2xl shadow-xl">
            <Camera className="w-5 h-5 mr-2" />
            Scan New Medicine
          </Button>
        </Link>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="shadow-lg border-0 bg-gradient-to-br from-blue-50 to-blue-100/50 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-blue-800">{stats.totalScans}</p>
              <p className="text-xs text-blue-600 font-medium">Total Scans</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 bg-gradient-to-br from-green-50 to-green-100/50 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-green-800">{stats.verifiedMatches}</p>
              <p className="text-xs text-green-600 font-medium">Verified</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 bg-gradient-to-br from-red-50 to-red-100/50 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-red-800">{stats.highRiskScans}</p>
              <p className="text-xs text-red-600 font-medium">High Risk</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 bg-gradient-to-br from-purple-50 to-purple-100/50 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-purple-800">{stats.recentScans}</p>
              <p className="text-xs text-purple-600 font-medium">This Week</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Scans */}
        <Card className="shadow-xl border-0 bg-white/95 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Recent Scans
            </CardTitle>
          </CardHeader>
          <CardContent>
            {scans.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Shield className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-sm">No scans yet!</p>
                <p className="text-xs text-slate-400">Start by scanning your first medicine</p>
              </div>
            ) : (
              <div className="space-y-3">
                {scans.slice(0, 5).map((scan) => (
                  <div key={scan.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div className="flex-1">
                      <p className="font-medium text-sm text-slate-800">
                        {scan.detected_name || "Unknown Medicine"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {format(new Date(scan.created_date), "MMM d 'at' h:mm a")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${getRiskColor(scan.counterfeit_risk)} text-xs`}>
                        {getRiskIcon(scan.counterfeit_risk)}
                        {scan.counterfeit_risk}
                      </Badge>
                      {scan.match_found && (
                        <div className="text-xs text-green-600 font-medium">
                          {(scan.confidence_score * 100).toFixed(0)}%
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Database Info */}
        <Card className="shadow-lg border-0 bg-gradient-to-br from-green-50 to-blue-50 backdrop-blur-sm">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-white" />
            </div>
            <h3 className="font-bold text-lg text-slate-800 mb-1">
              {medicines.length} Verified Medicines
            </h3>
            <p className="text-sm text-slate-600">
              Our trusted database for accurate verification
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}