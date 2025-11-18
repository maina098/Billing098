import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import AddHotspotPlan from "./AddHotspotPlan";
import HotspotPlansList from "./HotspotPlansList.tsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function HotspotPlans() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchPlans = async () => {
    setLoading(true);
    const { data, error } = await (supabase as any)
      .from("hotspot_plans")
      .select("*, stations(station_name)")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setPlans(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPlans();

    const channel = supabase
      .channel("hotspot_plans_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "hotspot_plans",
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Hotspot Plans</h2>
          <p className="text-muted-foreground">Manage your hotspot service plans</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Hotspot Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Hotspot Plan</DialogTitle>
            </DialogHeader>
            <AddHotspotPlan onSuccess={() => {
              setDialogOpen(false);
              fetchPlans();
            }} />
          </DialogContent>
        </Dialog>
      </div>

      <HotspotPlansList plans={plans} loading={loading} onRefresh={fetchPlans} />
    </div>
  );
}