import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function SMSSettings() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    apiKey: "",
    senderId: "",
    apiUrl: "",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from("sms_settings")
        .select("*")
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setFormData({
          apiKey: data.api_key || "",
          senderId: data.sender_id || "",
          apiUrl: data.api_url || "",
        });
      }
    } catch (error: any) {
      console.error("Error fetching SMS settings:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from("sms_settings")
        .upsert({
          id: 1,
          api_key: formData.apiKey,
          sender_id: formData.senderId,
          api_url: formData.apiUrl,
        });

      if (error) throw error;

      toast.success("SMS settings saved successfully!");
    } catch (error: any) {
      console.error("Error saving SMS settings:", error);
      toast.error(error.message || "Failed to save SMS settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-4 sm:p-6 bg-card border-border">
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="space-y-2">
          <Label htmlFor="apiUrl">SMS API URL</Label>
          <Input
            id="apiUrl"
            value={formData.apiUrl}
            onChange={(e) => setFormData({ ...formData, apiUrl: e.target.value })}
            placeholder="https://api.sms-provider.com/send"
            className="bg-background border-input"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="apiKey">API Key</Label>
          <Input
            id="apiKey"
            type="password"
            value={formData.apiKey}
            onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
            placeholder="Enter your SMS API key"
            className="bg-background border-input"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="senderId">Sender ID</Label>
          <Input
            id="senderId"
            value={formData.senderId}
            onChange={(e) => setFormData({ ...formData, senderId: e.target.value })}
            placeholder="Your Company Name"
            className="bg-background border-input"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90"
        >
          {loading ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </Card>
  );
}