import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Power, PowerOff, Trash2, Edit } from "lucide-react";

interface L2TPTunnelsListProps {
  refreshTrigger: number;
}

const L2TPTunnelsList = ({ refreshTrigger }: L2TPTunnelsListProps) => {
  const { toast } = useToast();
  const [tunnels, setTunnels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTunnels();
  }, [refreshTrigger]);

  const fetchTunnels = async () => {
    try {
      const { data, error } = await supabase
        .from("l2tp_tunnels")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTunnels(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleTunnelStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      const { error } = await supabase
        .from("l2tp_tunnels")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Tunnel ${newStatus === "active" ? "activated" : "deactivated"} successfully`,
      });

      fetchTunnels();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const deleteTunnel = async (id: string) => {
    if (!confirm("Are you sure you want to delete this tunnel?")) return;

    try {
      const { error } = await supabase
        .from("l2tp_tunnels")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Tunnel deleted successfully",
      });

      fetchTunnels();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Tunnels</CardTitle>
        <CardDescription>Manage and monitor your L2TP tunnel connections</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tunnel Name</TableHead>
              <TableHead>Server IP</TableHead>
              <TableHead>Remote IP</TableHead>
              <TableHead>Auth Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Uptime</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tunnels.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No tunnels configured yet
                </TableCell>
              </TableRow>
            ) : (
              tunnels.map((tunnel) => (
                <TableRow key={tunnel.id}>
                  <TableCell className="font-medium">{tunnel.tunnel_name}</TableCell>
                  <TableCell>{tunnel.server_ip}</TableCell>
                  <TableCell>{tunnel.remote_ip}</TableCell>
                  <TableCell className="uppercase">{tunnel.auth_type}</TableCell>
                  <TableCell>
                    <Badge variant={tunnel.status === "active" ? "default" : "secondary"}>
                      {tunnel.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{tunnel.uptime || "N/A"}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => toggleTunnelStatus(tunnel.id, tunnel.status)}
                        title={tunnel.status === "active" ? "Deactivate" : "Activate"}
                      >
                        {tunnel.status === "active" ? (
                          <PowerOff className="h-4 w-4" />
                        ) : (
                          <Power className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => deleteTunnel(tunnel.id)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default L2TPTunnelsList;