import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AddStationProps {
  onSuccess: () => void;
}

export default function AddStation({ onSuccess }: AddStationProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    stationName: "",
    domainName: "",
    location: "",
    nasIp: "",
    supportNumber: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await (supabase as any).from("stations").insert({
        station_name: formData.stationName,
        domain_name: formData.domainName,
        location: formData.location,
        nas_ip_address: formData.nasIp,
        customer_support_number: formData.supportNumber,
      });

      if (error) throw error;

      toast.success("Station added successfully!");
      setFormData({
        stationName: "",
        domainName: "",
        location: "",
        nasIp: "",
        supportNumber: "",
      });
      onSuccess();
    } catch (error: any) {
      console.error("Error adding station:", error);
      toast.error(error.message || "Failed to add station");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-4 sm:p-6 bg-card border-border">
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="stationName">Station Name</Label>
            <Input
              id="stationName"
              value={formData.stationName}
              onChange={(e) => setFormData({ ...formData, stationName: e.target.value })}
              required
              className="bg-background border-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
              className="bg-background border-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="domainName">Domain Name</Label>
            <Input
              id="domainName"
              type="text"
              value={formData.domainName}
              onChange={(e) => setFormData({ ...formData, domainName: e.target.value })}
              placeholder="example.com"
              className="bg-background border-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nasIp">NAS IP Address</Label>
            <Input
              id="nasIp"
              value={formData.nasIp}
              onChange={(e) => setFormData({ ...formData, nasIp: e.target.value })}
              placeholder="192.168.1.1"
              className="bg-background border-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="supportNumber">Customer Support Number</Label>
            <Input
              id="supportNumber"
              type="tel"
              value={formData.supportNumber}
              onChange={(e) => setFormData({ ...formData, supportNumber: e.target.value })}
              placeholder="+1234567890"
              className="bg-background border-input"
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90"
        >
          {loading ? "Adding Station..." : "Add Station"}
        </Button>
      </form>
    </Card>
  );
}