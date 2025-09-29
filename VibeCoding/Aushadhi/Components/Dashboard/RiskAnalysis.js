import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingDown, TrendingUp, Shield } from "lucide-react";

export default function RiskAnalysis({ scans }) {
  const getRiskStats = () => {
    const riskCounts = scans.reduce((acc, scan) => {
      acc[scan.counterfeit_risk] = (acc[scan.counterfeit_risk] || 0) + 1;
      return acc;
    }, {});

    return {
      high: riskCounts.high || 0,
      medium: riskCounts.medium || 0,
      low: riskCounts.low || 0,
      unknown: riskCounts.unknown || 0
    };
  };

  const getTopWarnings = () => {
    const warningCounts = {};
    scans.forEach(scan => {
      if (scan.warning_flags) {
        scan.warning_flags.forEach(flag => {
          warningCounts[flag] = (warningCounts[flag] || 0) + 1;
        });
      }
    });

    return Object.entries(warningCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
  };

  const riskStats = getRiskStats();
  const topWarnings = getTopWarnings();
  const totalScans = scans.length;

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            Risk Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(riskStats).map(([risk, count]) => {
              const percentage = totalScans > 0 ? (count / totalScans * 100).toFixed(1) : 0;
              const colors = {
                high: { bg: 'bg-red-500', text: 'text-red-600', light: 'bg-red-100' },
                medium: { bg: 'bg-yellow-500', text: 'text-yellow-600', light: 'bg-yellow-100' },
                low: { bg: 'bg-green-500', text: 'text-green-600', light: 'bg-green-100' },
                unknown: { bg: 'bg-gray-500', text: 'text-gray-600', light: 'bg-gray-100' }
              };

              return (
                <div key={risk} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full ${colors[risk].bg}`}></div>
                    <span className="font-medium text-slate-800 capitalize">{risk} Risk</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-slate-900">{count}</span>
                    <span className="text-sm text-slate-500">({percentage}%)</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Safety Score</span>
              <div className="flex items-center gap-2">
                {riskStats.high === 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span className={`font-semibold ${
                  riskStats.high === 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {riskStats.high === 0 ? 'Good' : 'Needs Attention'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            Common Warning Flags
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topWarnings.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Shield className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p>No warnings detected yet!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {topWarnings.map(([warning, count], index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">{warning}</p>
                  </div>
                  <Badge variant="outline" className="text-orange-600 border-orange-200">
                    {count} times
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}