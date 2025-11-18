import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Activity, Zap, WifiOff, TrendingUp } from "lucide-react";

const L2TPMetrics = () => {
  const [tunnels, setTunnels] = useState<any[]>([]);

  useEffect(() => {
    fetchTunnels();
    const interval = setInterval(fetchTunnels, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchTunnels = async () => {
    const { data } = await supabase
      .from("l2tp_tunnels")
      .select("*")
      .eq("status", "active");
    setTunnels(data || []);
  };

  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tunnels</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tunnels.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Latency</CardTitle>
            <Zap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {tunnels.length > 0
                ? Math.round(
                    tunnels.reduce((acc, t) => acc + (t.latency || 0), 0) / tunnels.length
                  )
                : 0}
              ms
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Packet Loss</CardTitle>
            <WifiOff className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {tunnels.length > 0
                ? (
                    tunnels.reduce((acc, t) => acc + (t.packet_loss || 0), 0) / tunnels.length
                  ).toFixed(1)
                : 0}
              %
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bandwidth</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {tunnels
                .reduce((acc, t) => acc + (t.bandwidth_usage || 0), 0)
                .toFixed(2)}{" "}
              Mbps
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tunnel Health Status</CardTitle>
          <CardDescription>Real-time performance metrics for each tunnel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tunnels.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No active tunnels to monitor
              </p>
            ) : (
              tunnels.map((tunnel) => (
                <div
                  key={tunnel.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="space-y-1">
                    <h4 className="font-semibold">{tunnel.tunnel_name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {tunnel.server_ip} ↔ {tunnel.remote_ip}
                    </p>
                  </div>
                  <div className="flex gap-6 text-sm">
                    <div>
                      <p className="text-muted-foreground">Uptime</p>
                      <p className="font-medium">{tunnel.uptime || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Latency</p>
                      <p className="font-medium">{tunnel.latency || 0}ms</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Packet Loss</p>
                      <p className="font-medium">{tunnel.packet_loss || 0}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Bandwidth</p>
                      <p className="font-medium">{tunnel.bandwidth_usage || 0} Mbps</p>
                    </div>
                    <Badge
                      variant={
                        (tunnel.packet_loss || 0) < 1 && (tunnel.latency || 0) < 100
                          ? "default"
                          : "destructive"
                      }
                    >
                      {(tunnel.packet_loss || 0) < 1 && (tunnel.latency || 0) < 100
                        ? "Healthy"
                        : "Warning"}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default L2TPMetrics;