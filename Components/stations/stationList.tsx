import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Settings } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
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

interface Station {
  id: string;
  station_name: string;
  domain_name: string;
  location: string;
  nas_ip_address: string;
  created_at: string;
}

export default function StationsList() {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStations();

    const channel = supabase
      .channel("stations-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "stations" }, () => {
        fetchStations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchStations = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from("stations")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setStations(data || []);
    } catch (error) {
      console.error("Error fetching stations:", error);
      toast.error("Failed to load stations");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await (supabase as any).from("stations").delete().eq("id", id);
      if (error) throw error;
      toast.success("Station deleted successfully");
    } catch (error: any) {
      console.error("Error deleting station:", error);
      toast.error(error.message || "Failed to delete station");
    }
  };

  if (loading) {
    return <div className="text-muted-foreground">Loading stations...</div>;
  }

  if (stations.length === 0) {
    return (
      <Card className="p-8 text-center bg-card border-border">
        <p className="text-muted-foreground">No stations found. Add your first station to get started.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {stations.map((station) => (
        <Card key={station.id} className="p-6 bg-card border-border hover:border-primary/50 transition-all">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Station Name</p>
              <p className="font-medium text-foreground">{station.station_name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Location</p>
              <p className="font-medium text-foreground">{station.location}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Domain</p>
              <p className="font-medium text-foreground">{station.domain_name || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">NAS IP Address</p>
              <p className="font-medium text-foreground">{station.nas_ip_address || "N/A"}</p>
            </div>
          </div>

          <div className="flex gap-2 mt-4 pt-4 border-t border-border">
            <Button variant="outline" size="sm" className="gap-2">
              <Settings className="h-4 w-4" />
              Config Script
            </Button>
            <Button variant="outline" size="sm">Login Page</Button>
            <div className="flex-1" />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Station</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this station? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDelete(station.id)}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </Card>
      ))}
    </div>
  );
}