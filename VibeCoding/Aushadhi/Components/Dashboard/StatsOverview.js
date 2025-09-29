import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  TrendingUp
} from "lucide-react";

export default function StatsOverview({ stats }) {
  const statCards = [
    {
      title: "Total Scans",
      value: stats.totalScans,
      icon: Activity,
      bgColor: "from-blue-500 to-blue-600",
      textColor: "text-blue-600",
      bgLight: "bg-blue-50"
    },
    {
      title: "High Risk Detected",
      value: stats.highRiskScans,
      icon: AlertTriangle,
      bgColor: "from-red-500 to-red-600",
      textColor: "text-red-600",
      bgLight: "bg-red-50"
    },
    {
      title: "Verified Matches",
      value: stats.verifiedMatches,
      icon: CheckCircle,
      bgColor: "from-green-500 to-green-600",
      textColor: "text-green-600",
      bgLight: "bg-green-50"
    },
    {
      title: "This Week",
      value: stats.recentScans,
      icon: Clock,
      bgColor: "from-purple-500 to-purple-600",
      textColor: "text-purple-600",
      bgLight: "bg-purple-50"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => (
        <Card key={index} className="relative overflow-hidden shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
          <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.bgColor} opacity-5 rounded-full transform translate-x-8 -translate-y-8`} />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              {stat.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${stat.bgLight}`}>
              <stat.icon className={`w-5 h-5 ${stat.textColor}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900 mb-2">
              {stat.value}
            </div>
            {stat.title === "This Week" && (
              <div className="flex items-center text-sm">
                <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
                <span className="text-green-600 font-medium">
                  Active monitoring
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}