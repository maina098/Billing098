import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

interface AddHotspotPlanProps {
  onSuccess: () => void;
}

export default function AddHotspotPlan({ onSuccess }: AddHotspotPlanProps) {
  const { toast } = useToast();
  const [stations, setStations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    plan_name: "",
    station_id: "",
    expires_in: "",
    expiration_unit: "days",
    device_limit: "",
    amount: "",
    bandwidth_enabled: true,
    download_speed: "",
    upload_speed: "",
    status: "active",
  });

  useEffect(() => {
    fetchStations();
  }, []);

  const fetchStations = async () => {
    const { data, error } = await (supabase as any)
      .from("stations")
      .select("id, station_name, location")
      .order("station_name");
    
    if (error) {
      console.error("Error fetching stations:", error);
      toast({
        title: "Error",
        description: "Failed to load stations",
        variant: "destructive",
      });
      return;
    }
    
    if (data) {
      setStations(data);
      // Auto-select first station if available
      if (data.length > 0 && !formData.station_id) {
        setFormData(prev => ({ ...prev, station_id: data[0].id }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await (supabase as any).from("hotspot_plans").insert([
      {
        plan_name: formData.plan_name,
        station_id: formData.station_id,
        expires_in: parseInt(formData.expires_in),
        expiration_unit: formData.expiration_unit,
        device_limit: parseInt(formData.device_limit),
        amount: parseFloat(formData.amount),
        bandwidth_enabled: formData.bandwidth_enabled,
        download_speed: formData.download_speed || null,
        upload_speed: formData.upload_speed || null,
        status: formData.status,
      },
    ]);

    setLoading(false);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Hotspot plan created successfully",
      });
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="plan_name">Plan Name</Label>
          <Input
            id="plan_name"
            value={formData.plan_name}
            onChange={(e) => setFormData({ ...formData, plan_name: e.target.value })}
            placeholder="e.g., Daily 1GB"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="station_id">Select Station</Label>
          <Select
            value={formData.station_id}
            onValueChange={(value) => setFormData({ ...formData, station_id: value })}
            required
          >
            <SelectTrigger className="bg-background border-input">
              <SelectValue placeholder={stations.length === 0 ? "No stations available" : "Select station"} />
            </SelectTrigger>
            <SelectContent className="bg-popover z-50">
              {stations.length === 0 ? (
                <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                  No stations found. Please add a station first.
                </div>
              ) : (
                stations.map((station) => (
                  <SelectItem key={station.id} value={station.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">{station.station_name}</span>
                      {station.location && (
                        <span className="text-xs text-muted-foreground">{station.location}</span>
                      )}
                    </div>
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          {stations.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Add a station from the Stations page before creating plans
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="expires_in">Expires In</Label>
          <Input
            id="expires_in"
            type="number"
            value={formData.expires_in}
            onChange={(e) => setFormData({ ...formData, expires_in: e.target.value })}
            placeholder="e.g., 1"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="expiration_unit">Expiration Unit</Label>
          <Select
            value={formData.expiration_unit}
            onValueChange={(value) => setFormData({ ...formData, expiration_unit: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hours">Hours</SelectItem>
              <SelectItem value="days">Days</SelectItem>
              <SelectItem value="weeks">Weeks</SelectItem>
              <SelectItem value="months">Months</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="device_limit">Number of Devices</Label>
          <Input
            id="device_limit"
            type="number"
            value={formData.device_limit}
            onChange={(e) => setFormData({ ...formData, device_limit: e.target.value })}
            placeholder="e.g., 1"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">Amount (KES)</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="e.g., 50"
            required
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="bandwidth_enabled"
          checked={formData.bandwidth_enabled}
          onCheckedChange={(checked) =>
            setFormData({ ...formData, bandwidth_enabled: checked })
          }
        />
        <Label htmlFor="bandwidth_enabled">Enable Bandwidth Limits</Label>
      </div>

      {formData.bandwidth_enabled && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="download_speed">Download Speed (Mbps)</Label>
            <Input
              id="download_speed"
              value={formData.download_speed}
              onChange={(e) => setFormData({ ...formData, download_speed: e.target.value })}
              placeholder="e.g., 10M"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="upload_speed">Upload Speed (Mbps)</Label>
            <Input
              id="upload_speed"
              value={formData.upload_speed}
              onChange={(e) => setFormData({ ...formData, upload_speed: e.target.value })}
              placeholder="e.g., 5M"
            />
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-4">
        <Button 
          type="submit" 
          disabled={loading || stations.length === 0}
          className="bg-gradient-to-r from-primary to-secondary"
        >
          {loading ? "Creating..." : "Add Plan"}
        </Button>
      </div>
    </form>
  );
}