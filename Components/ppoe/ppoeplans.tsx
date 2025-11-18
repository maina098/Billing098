import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AddPPPoEPlan } from "./AddPPPoEPlan";
import { PPPoEPlansList } from "./PPPoEPlansList";
import { useToast } from "@/hooks/use-toast";

export function PPPoEPlans() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const fetchPlans = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('pppoe_plans')
        .select(`
          *,
          stations (
            station_name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPlans(data || []);
    } catch (error: any) {
      toast({
        title: "Error fetching plans",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();

    const channel = supabase
      .channel('pppoe_plans_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'pppoe_plans'
        },
        () => {
          fetchPlans();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>PPPoE Plans</CardTitle>
            <CardDescription>Manage your PPPoE subscription plans</CardDescription>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Plan
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New PPPoE Plan</DialogTitle>
              </DialogHeader>
              <AddPPPoEPlan onSuccess={() => {
                setIsAddDialogOpen(false);
                fetchPlans();
              }} />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <PPPoEPlansList plans={plans} loading={loading} onUpdate={fetchPlans} />
      </CardContent>
    </Card>
  );
}