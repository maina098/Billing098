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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Ticket } from "lucide-react";

export default function GenerateAccessCode() {
  const { toast } = useToast();
  const [stations, setStations] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    station_id: "",
    plan_id: "",
    payment_method: "cash",
    phone: "",
    purpose: "compensation",
  });

  useEffect(() => {
    fetchStations();
  }, []);

  useEffect(() => {
    if (formData.station_id) {
      fetchPlans(formData.station_id);
    }
  }, [formData.station_id]);

  const fetchStations = async () => {
    const { data } = await (supabase as any)
      .from("stations")
      .select("id, station_name")
      .order("station_name");
    if (data) setStations(data);
  };

  const fetchPlans = async (stationId: string) => {
    const { data } = await (supabase as any)
      .from("hotspot_plans")
      .select("id, plan_name, amount, plan_duration")
      .eq("station_id", stationId)
      .eq("status", "active");
    if (data) setPlans(data);
  };

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 12; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const accessCode = generateRandomCode();
    const selectedPlan = plans.find((p) => p.id === formData.plan_id);

    const { error } = await (supabase as any).from("access_codes").insert([
      {
        access_code: accessCode,
        station_id: formData.station_id,
        plan_id: formData.plan_id,
        phone: formData.phone || null,
        payment_method: formData.payment_method,
        purpose: formData.purpose,
        status: "unused",
        device_limit: 1,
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
      setGeneratedCode(accessCode);
      toast({
        title: "Success",
        description: "Access code generated successfully",
      });
      
      // Reset form
      setFormData({
        station_id: formData.station_id,
        plan_id: "",
        payment_method: "cash",
        phone: "",
        purpose: "compensation",
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Generate Access Code</h2>
        <p className="text-muted-foreground">Create new access codes for users</p>
      </div>

      {generatedCode && (
        <Card className="border-primary bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ticket className="h-5 w-5" />
              Generated Access Code
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold font-mono tracking-wider text-primary">
                {generatedCode}
              </div>
              <p className="text-sm text-muted-foreground">
                Save this code and share it with the user
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="station_id">Select Station</Label>
              <Select
                value={formData.station_id}
                onValueChange={(value) => setFormData({ ...formData, station_id: value, plan_id: "" })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a station" />
                </SelectTrigger>
                <SelectContent>
                  {stations.map((station) => (
                    <SelectItem key={station.id} value={station.id}>
                      {station.station_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan_id">Select Plan</Label>
              <Select
                value={formData.plan_id}
                onValueChange={(value) => setFormData({ ...formData, plan_id: value })}
                required
                disabled={!formData.station_id}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a plan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.plan_name} - KES {plan.amount} ({plan.plan_duration})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_method">Payment Method</Label>
              <Select
                value={formData.payment_method}
                onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compensation">Compensation</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="mpesa">M-Pesa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.payment_method !== "compensation" && (
              <div className="space-y-2">
                <Label htmlFor="phone">User Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g., +254712345678"
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose</Label>
              <Select
                value={formData.purpose}
                onValueChange={(value) => setFormData({ ...formData, purpose: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compensation">Compensation</SelectItem>
                  <SelectItem value="sale">Sale</SelectItem>
                  <SelectItem value="promotion">Promotion</SelectItem>
                  <SelectItem value="test">Test</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Generating..." : "Generate Access Code"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}