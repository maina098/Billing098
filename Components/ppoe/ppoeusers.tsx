import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AddPPPoEUser } from "./AddPPPoEUser";
import { PPPoEUsersList } from "./PPPoEUsersList";
import { useToast } from "@/hooks/use-toast";

export function PPPoEUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const fetchUsers = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('pppoe_users')
        .select(`
          *,
          stations (
            station_name
          ),
          pppoe_plans (
            plan_name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error: any) {
      toast({
        title: "Error fetching users",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();

    const channel = supabase
      .channel('pppoe_users_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'pppoe_users'
        },
        () => {
          fetchUsers();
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
            <CardTitle>PPPoE Users</CardTitle>
            <CardDescription>Manage PPPoE user accounts</CardDescription>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New PPPoE User</DialogTitle>
              </DialogHeader>
              <AddPPPoEUser onSuccess={() => {
                setIsAddDialogOpen(false);
                fetchUsers();
              }} />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <PPPoEUsersList users={users} loading={loading} onUpdate={fetchUsers} />
      </CardContent>
    </Card>
  );
}