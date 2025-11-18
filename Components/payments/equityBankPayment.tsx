import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

interface EquityPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId: string;
  planName: string;
  planType: 'hotspot' | 'pppoe';
  amount: number;
  accountId?: string;
  onSuccess?: () => void;
}

export const EquityPaymentDialog = ({
  open,
  onOpenChange,
  planId,
  planName,
  planType,
  amount,
  accountId,
  onSuccess,
}: EquityPaymentDialogProps) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handlePayment = async () => {
    if (!phoneNumber || phoneNumber.length < 10) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase.functions.invoke('process-equity-payment', {
        body: {
          phoneNumber,
          amount,
          planId,
          planType,
          userId: user?.id,
          accountId,
        },
      });

      if (error) throw error;

      toast({
        title: "Payment Initiated",
        description: data.message || "Check your phone for payment prompt",
      });

      // Simulate verification after 3 seconds (in production, use webhook)
      setTimeout(async () => {
        const { data: verifyData } = await supabase.functions.invoke('verify-equity-payment', {
          body: { transactionId: data.transaction.transaction_code },
        });

        if (verifyData?.verified) {
          toast({
            title: "Payment Successful",
            description: "Your account has been activated",
          });
          onSuccess?.();
          onOpenChange(false);
        }
      }, 3000);

    } catch (error: any) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pay with Equity Bank</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Plan: {planName}</p>
            <p className="text-2xl font-bold">KES {amount}</p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              placeholder="0712345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={loading}
            />
          </div>

          <Button 
            onClick={handlePayment} 
            disabled={loading}
            className="w-full"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Pay Now
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            Using sample Equity Bank API. Replace with production keys.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};