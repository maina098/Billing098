import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Building2, CreditCard } from "lucide-react";

interface DirectPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId: string;
  planName: string;
  amount: number;
  onSuccess?: () => void;
}

export const DirectPaymentDialog = ({
  open,
  onOpenChange,
  planId,
  planName,
  amount,
  onSuccess,
}: DirectPaymentDialogProps) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"coop" | "equity">("coop");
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
      const functionName = paymentMethod === "coop" ? "process-coop-payment" : "process-equity-payment";
      
      const { data, error } = await supabase.functions.invoke(functionName, {
        body: {
          phoneNumber,
          amount,
          planId,
          planType: "hotspot",
          userId: null, // Public captive portal doesn't require auth
        },
      });

      if (error) throw error;

      toast({
        title: "Payment Initiated",
        description: "Check your phone for payment prompt",
      });

      // Simulate verification after 3 seconds
      setTimeout(async () => {
        const verifyFunction = paymentMethod === "coop" ? "verify-coop-payment" : "verify-equity-payment";
        const { data: verifyData } = await supabase.functions.invoke(verifyFunction, {
          body: { transactionId: data.transaction.transaction_code },
        });

        if (verifyData?.verified) {
          toast({
            title: "Payment Successful",
            description: `Access code: ${verifyData.accessCode || data.accessCode}`,
            duration: 10000,
          });
          onSuccess?.();
          onOpenChange(false);
          setPhoneNumber("");
        }
      }, 3000);

    } catch (error: any) {
      toast({
        title: "Payment Failed",
        description: error.message || "Please try again",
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
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>
            Enter your phone number to receive payment prompt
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

          <div className="space-y-3">
            <Label>Payment Method</Label>
            <RadioGroup value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
              <div className="flex items-center space-x-3 rounded-lg border p-3 hover:bg-accent cursor-pointer">
                <RadioGroupItem value="coop" id="coop" />
                <Label htmlFor="coop" className="flex items-center gap-2 cursor-pointer flex-1">
                  <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Co-operative Bank</p>
                    <p className="text-xs text-muted-foreground">M-Banking</p>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 rounded-lg border p-3 hover:bg-accent cursor-pointer">
                <RadioGroupItem value="equity" id="equity" />
                <Label htmlFor="equity" className="flex items-center gap-2 cursor-pointer flex-1">
                  <div className="h-10 w-10 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Equity Bank</p>
                    <p className="text-xs text-muted-foreground">Eazzy Pay</p>
                  </div>
                </Label>
              </div>
            </RadioGroup>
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
              Enter your M-Pesa registered phone number
            </p>
          </div>

          <Button 
            onClick={handlePayment} 
            disabled={loading}
            className="w-full"
            size="lg"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Processing..." : `Pay KES ${amount.toLocaleString()}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};