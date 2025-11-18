import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

interface AddL2TPTunnelProps {
  onTunnelAdded: () => void;
}

const AddL2TPTunnel = ({ onTunnelAdded }: AddL2TPTunnelProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tunnel_name: "",
    server_ip: "",
    remote_ip: "",
    secret_key: "",
    auth_type: "pap",
    status: "inactive"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from("l2tp_tunnels")
        .insert([formData]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "L2TP tunnel created successfully",
      });

      setFormData({
        tunnel_name: "",
        server_ip: "",
        remote_ip: "",
        secret_key: "",
        auth_type: "pap",
        status: "inactive"
      });

      onTunnelAdded();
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New L2TP Tunnel</CardTitle>
        <CardDescription>Configure a new secure VPN tunnel connection</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tunnel_name">Tunnel Name</Label>
              <Input
                id="tunnel_name"
                value={formData.tunnel_name}
                onChange={(e) => setFormData({ ...formData, tunnel_name: e.target.value })}
                placeholder="e.g., Main-Office-VPN"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="server_ip">Server IP Address</Label>
              <Input
                id="server_ip"
                value={formData.server_ip}
                onChange={(e) => setFormData({ ...formData, server_ip: e.target.value })}
                placeholder="e.g., 192.168.1.1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="remote_ip">Remote IP Address</Label>
              <Input
                id="remote_ip"
                value={formData.remote_ip}
                onChange={(e) => setFormData({ ...formData, remote_ip: e.target.value })}
                placeholder="e.g., 10.0.0.1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="secret_key">Secret Key</Label>
              <Input
                id="secret_key"
                type="password"
                value={formData.secret_key}
                onChange={(e) => setFormData({ ...formData, secret_key: e.target.value })}
                placeholder="Enter encryption key"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="auth_type">Authentication Type</Label>
              <Select
                value={formData.auth_type}
                onValueChange={(value) => setFormData({ ...formData, auth_type: value })}
              >
                <SelectTrigger id="auth_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pap">PAP</SelectItem>
                  <SelectItem value="chap">CHAP</SelectItem>
                  <SelectItem value="mschap">MS-CHAP</SelectItem>
                  <SelectItem value="mschapv2">MS-CHAPv2</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Initial Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Tunnel
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default AddL2TPTunnel;