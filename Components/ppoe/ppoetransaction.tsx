import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export function PPPoETransactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const fetchTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select(`
          *,
          pppoe_users (
            username,
            full_name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTransactions(data || []);
    } catch (error: any) {
      toast({
        title: "Error fetching transactions",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Activate user when transaction is completed
  useEffect(() => {
    const checkAndActivateUsers = async () => {
      const completedTransactions = transactions.filter(
        (t) => t.status === 'completed' && t.user_id
      );

      for (const transaction of completedTransactions) {
        try {
          const { error } = await supabase.functions.invoke('activate-pppoe-user', {
            body: { userId: transaction.user_id },
          });

          if (error) {
            console.error('Error activating user:', error);
          }
        } catch (error) {
          console.error('Error calling activation function:', error);
        }
      }
    };

    if (transactions.length > 0) {
      checkAndActivateUsers();
    }
  }, [transactions]);

  useEffect(() => {
    fetchTransactions();

    const channel = supabase
      .channel('transactions_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions',
          filter: 'service_type=eq.pppoe'
        },
        () => {
          fetchTransactions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredTransactions = transactions.filter(
    (transaction) =>
      transaction.pppoe_users?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.pppoe_users?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.transaction_code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>PPPoE Transactions</CardTitle>
        <CardDescription>Real-time PPPoE payment transactions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by username, name, or transaction code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="text-center py-8">Loading transactions...</div>
        ) : filteredTransactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {searchTerm ? "No transactions match your search" : "No transactions found"}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Transaction Code</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="text-sm">
                    {format(new Date(transaction.created_at), 'dd/MM/yyyy HH:mm')}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {transaction.transaction_code || 'N/A'}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {transaction.pppoe_users?.full_name || 'N/A'}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {transaction.pppoe_users?.username}
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell className="font-semibold">
                    KES {transaction.amount?.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{transaction.payment_method}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        transaction.status === 'completed'
                          ? 'default'
                          : transaction.status === 'pending'
                          ? 'secondary'
                          : 'destructive'
                      }
                    >
                      {transaction.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}