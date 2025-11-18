import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2, ToggleLeft, ToggleRight, ShoppingCart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PaymentMethodDialog } from "@/components/payments/PaymentMethodDialog";

interface HotspotPlansListProps {
  plans: any[];
  loading: boolean;
  onRefresh: () => void;
}

export default function HotspotPlansList({ plans, loading, onRefresh }: HotspotPlansListProps) {
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);

  const handlePurchase = (plan: any) => {
    setSelectedPlan(plan);
    setPaymentDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    const { error } = await (supabase as any).from("hotspot_plans").delete().eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Plan deleted successfully",
      });
      onRefresh();
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    const { error } = await (supabase as any)
      .from("hotspot_plans")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: `Plan ${newStatus === "active" ? "enabled" : "disabled"}`,
      });
      onRefresh();
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading plans...</div>;
  }

  if (plans.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No hotspot plans yet. Create your first plan to get started.
      </div>
    );
  }

  return (
    <>
      <div className="border rounded-lg bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead className="min-w-[150px]">Plan Name</TableHead>
              <TableHead className="min-w-[100px]">Duration</TableHead>
              <TableHead className="min-w-[120px] hidden md:table-cell">Station</TableHead>
              <TableHead className="min-w-[80px] hidden lg:table-cell">Devices</TableHead>
              <TableHead className="min-w-[120px] hidden xl:table-cell">Bandwidth</TableHead>
              <TableHead className="min-w-[100px]">Amount</TableHead>
              <TableHead className="min-w-[80px]">Status</TableHead>
              <TableHead className="min-w-[180px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plans.map((plan, index) => (
              <TableRow key={plan.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell className="font-medium">{plan.plan_name}</TableCell>
                <TableCell>{plan.plan_duration}</TableCell>
                <TableCell className="hidden md:table-cell">{plan.stations?.station_name || "N/A"}</TableCell>
                <TableCell className="hidden lg:table-cell">{plan.device_limit}</TableCell>
                <TableCell className="hidden xl:table-cell">
                  {plan.bandwidth_enabled ? (
                    <span className="text-sm">
                      {plan.download_speed || "N/A"} / {plan.upload_speed || "N/A"}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Unlimited</span>
                  )}
                </TableCell>
                <TableCell className="font-semibold">KES {plan.amount}</TableCell>
                <TableCell>
                  <Badge variant={plan.status === "enabled" ? "default" : "secondary"}>
                    {plan.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 flex-wrap">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handlePurchase(plan)}
                      disabled={plan.status !== "enabled"}
                      className="bg-gradient-to-r from-primary to-secondary"
                    >
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">Buy</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleStatus(plan.id, plan.status)}
                    >
                      {plan.status === "enabled" ? (
                        <ToggleRight className="h-4 w-4" />
                      ) : (
                        <ToggleLeft className="h-4 w-4" />
                      )}
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="max-w-[90vw] sm:max-w-lg">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Plan</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{plan.plan_name}"? This action cannot
                            be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(plan.id)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {selectedPlan && (
        <PaymentMethodDialog
          open={paymentDialogOpen}
          onOpenChange={setPaymentDialogOpen}
          planId={selectedPlan.id}
          planName={selectedPlan.plan_name}
          planType="hotspot"
          amount={selectedPlan.amount}
          onSuccess={() => {
            toast({
              title: "Payment Successful",
              description: "Hotspot plan activated successfully",
            });
            onRefresh();
          }}
        />
      )}
    </>
  );
}