import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Building2 } from "lucide-react";

interface CoopBankPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId: string;
  planName: string;
  planType: 'hotspot' | 'pppoe';
  amount: number;
  accountId?: string;
  onSuccess?: () => void;
}

export const CoopBankPaymentDialog = ({
  open,
  onOpenChange,
  planId,
  planName,
  planType,
  amount,
  accountId,
  onSuccess,
}: CoopBankPaymentDialogProps) => {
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
      
      const { data, error } = await supabase.functions.invoke('process-coop-payment', {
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
        description: `Payment to Co-op Bank account ${data.paymentDetails?.accountNumber || 'N/A'}. Check your phone for STK push.`,
      });

      // Simulate verification after 3 seconds (in production, use webhook)
      setTimeout(async () => {
        const { data: verifyData } = await supabase.functions.invoke('verify-coop-payment', {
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Pay with Co-operative Bank
          </DialogTitle>
          <DialogDescription>
            Complete your payment via Co-op Bank M-Banking
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/50 p-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Plan</p>
              <p className="font-semibold">{planName}</p>
            </div>
            <div className="mt-3 space-y-1">
              <p className="text-sm text-muted-foreground">Amount</p>
              <p className="text-3xl font-bold text-primary">KES {amount.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phone">Mobile Number</Label>
            <Input
              id="phone"
              placeholder="07XX XXX XXX"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={loading}
              className="font-mono"
            />
            <p className="text-xs text-muted-foreground">
              Enter the phone number linked to your Co-op Bank account
            </p>
          </div>

          <Button 
            onClick={handlePayment} 
            disabled={loading}
            className="w-full"
            size="lg"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Processing..." : "Pay Now"}
          </Button>

          <div className="rounded-lg bg-blue-50 dark:bg-blue-950/20 p-3 text-xs text-blue-900 dark:text-blue-100">
            <p className="font-semibold mb-1">Note:</p>
            <p>Using sample Co-op Bank API. Replace with production credentials before going live.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};