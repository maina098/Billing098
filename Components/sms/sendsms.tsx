import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function SendSMS() {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    recipient: "",
    message: "",
    userId: "",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from("pppoe_users")
        .select("id, username, phone_number, full_name")
        .not("phone_number", "is", null);

      if (error) throw error;
      setUsers(data || []);
    } catch (error: any) {
      console.error("Error fetching users:", error);
    }
  };

  const handleUserSelect = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setFormData({
        ...formData,
        userId,
        recipient: user.phone_number || "",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("send-sms", {
        body: {
          phoneNumber: formData.recipient,
          message: formData.message,
          userId: formData.userId || null,
        },
      });

      if (error) throw error;

      toast.success("SMS sent successfully!");
      setFormData({
        recipient: "",
        message: "",
        userId: "",
      });
    } catch (error: any) {
      console.error("Error sending SMS:", error);
      toast.error(error.message || "Failed to send SMS");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-4 sm:p-6 bg-card border-border">
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="space-y-2">
          <Label htmlFor="user">Select User (Optional)</Label>
          <Select value={formData.userId} onValueChange={handleUserSelect}>
            <SelectTrigger className="bg-background border-input">
              <SelectValue placeholder="Select a user or enter phone number manually" />
            </SelectTrigger>
            <SelectContent>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.full_name || user.username} - {user.phone_number}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="recipient">Phone Number</Label>
          <Input
            id="recipient"
            type="tel"
            value={formData.recipient}
            onChange={(e) => setFormData({ ...formData, recipient: e.target.value })}
            placeholder="+254712345678"
            required
            className="bg-background border-input"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Enter your message here..."
            required
            rows={5}
            className="bg-background border-input"
          />
          <p className="text-xs text-muted-foreground">
            {formData.message.length} characters
          </p>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90"
        >
          {loading ? "Sending..." : "Send SMS"}
        </Button>
      </form>
    </Card>
  );
}