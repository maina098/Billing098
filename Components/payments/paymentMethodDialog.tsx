import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Building2, CreditCard } from "lucide-react";
import { CoopBankPaymentDialog } from "./CoopBankPaymentDialog";
import { EquityPaymentDialog } from "./EquityPaymentDialog";

interface PaymentMethodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId: string;
  planName: string;
  planType: 'hotspot' | 'pppoe';
  amount: number;
  accountId?: string;
  onSuccess?: () => void;
}

export const PaymentMethodDialog = ({
  open,
  onOpenChange,
  planId,
  planName,
  planType,
  amount,
  accountId,
  onSuccess,
}: PaymentMethodDialogProps) => {
  const [coopDialogOpen, setCoopDialogOpen] = useState(false);
  const [equityDialogOpen, setEquityDialogOpen] = useState(false);

  const handleMethodSelect = (method: 'coop' | 'equity') => {
    onOpenChange(false);
    if (method === 'coop') {
      setCoopDialogOpen(true);
    } else {
      setEquityDialogOpen(true);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Select Payment Method</DialogTitle>
            <DialogDescription>
              Choose your preferred bank for payment
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-lg border bg-card p-4 mb-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Plan</p>
                <p className="font-semibold">{planName}</p>
              </div>
              <div className="mt-2">
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="text-2xl font-bold text-primary">KES {amount.toLocaleString()}</p>
              </div>
            </div>

            <Button
              onClick={() => handleMethodSelect('coop')}
              className="w-full justify-start h-auto py-4"
              variant="outline"
            >
              <div className="flex items-center gap-3 w-full">
                <div className="h-12 w-12 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div className="text-left">
                  <p className="font-semibold">Co-operative Bank</p>
                  <p className="text-xs text-muted-foreground">M-Banking / Paybill</p>
                </div>
              </div>
            </Button>

            <Button
              onClick={() => handleMethodSelect('equity')}
              className="w-full justify-start h-auto py-4"
              variant="outline"
            >
              <div className="flex items-center gap-3 w-full">
                <div className="h-12 w-12 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                  <CreditCard className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <div className="text-left">
                  <p className="font-semibold">Equity Bank</p>
                  <p className="text-xs text-muted-foreground">Eazzy Pay / M-Banking</p>
                </div>
              </div>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <CoopBankPaymentDialog
        open={coopDialogOpen}
        onOpenChange={setCoopDialogOpen}
        planId={planId}
        planName={planName}
        planType={planType}
        amount={amount}
        accountId={accountId}
        onSuccess={onSuccess}
      />

      <EquityPaymentDialog
        open={equityDialogOpen}
        onOpenChange={setEquityDialogOpen}
        planId={planId}
        planName={planName}
        planType={planType}
        amount={amount}
        accountId={accountId}
        onSuccess={onSuccess}
      />
    </>
  );
};