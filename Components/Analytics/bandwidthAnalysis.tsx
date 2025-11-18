import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Activity, TrendingUp, Zap, WifiOff } from "lucide-react";

interface BandwidthAnalyticsProps {
  filters: any;
}

export const BandwidthAnalytics = ({ filters }: BandwidthAnalyticsProps) => {
  // Mock data - in production, this would come from network monitoring tools
  const bandwidthData = [
    { time: "00:00", upload: 45, download: 120 },
    { time: "04:00", upload: 30, download: 80 },
    { time: "08:00", upload: 85, download: 210 },
    { time: "12:00", upload: 120, download: 320 },
    { time: "16:00", upload: 150, download: 380 },
    { time: "20:00", upload: 180, download: 450 },
    { time: "23:59", upload: 90, download: 200 },
  ];

  const peakHours = [
    { hour: "12:00-13:00", usage: 450 },
    { hour: "18:00-19:00", usage: 420 },
    { hour: "20:00-21:00", usage: 480 },
    { hour: "21:00-22:00", usage: 390 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Peak Usage</p>
                <p className="text-2xl font-bold">480 Mbps</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Bandwidth</p>
                <p className="text-2xl font-bold">245 Mbps</p>
              </div>
              <Activity className="h-8 w-8 text-secondary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Traffic</p>
                <p className="text-2xl font-bold">1.2 TB</p>
              </div>
              <Zap className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Downtime</p>
                <p className="text-2xl font-bold">0.02%</p>
              </div>
              <WifiOff className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bandwidth Usage (24h)</CardTitle>
          <CardDescription>Upload and download traffic over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              upload: {
                label: "Upload",
                color: "hsl(var(--primary))",
              },
              download: {
                label: "Download",
                color: "hsl(var(--secondary))",
              },
            }}
            className="h-[400px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={bandwidthData}>
                <defs>
                  <linearGradient id="colorUpload" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorDownload" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="upload"
                  stroke="hsl(var(--primary))"
                  fillOpacity={1}
                  fill="url(#colorUpload)"
                  name="Upload (Mbps)"
                />
                <Area
                  type="monotone"
                  dataKey="download"
                  stroke="hsl(var(--secondary))"
                  fillOpacity={1}
                  fill="url(#colorDownload)"
                  name="Download (Mbps)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Peak Traffic Hours</CardTitle>
          <CardDescription>Network traffic peaks during the day</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              usage: {
                label: "Usage (Mbps)",
                color: "hsl(var(--accent))",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={peakHours}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="usage" fill="hsl(var(--accent))" name="Usage (Mbps)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
};