import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { DollarSign, TrendingUp, Users, Activity } from "lucide-react";

interface FinancialStats {
  totalRevenue: number;
  todayRevenue: number;
  totalTransactions: number;
  activeAccounts: number;
  pendingPayments: number;
}

export const FinancialAnalytics = () => {
  const [stats, setStats] = useState<FinancialStats>({
    totalRevenue: 0,
    todayRevenue: 0,
    totalTransactions: 0,
    activeAccounts: 0,
    pendingPayments: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      // Total revenue
      const { data: allTransactions } = await supabase
        .from('transactions' as any)
        .select('amount, status')
        .eq('status', 'completed');

      const totalRevenue = allTransactions?.reduce((sum: number, t: any) => sum + Number(t.amount), 0) || 0;

      // Today's revenue
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const { data: todayTransactions } = await supabase
        .from('transactions' as any)
        .select('amount')
        .eq('status', 'completed')
        .gte('created_at', today.toISOString());

      const todayRevenue = todayTransactions?.reduce((sum: number, t: any) => sum + Number(t.amount), 0) || 0;

      // Total transactions
      const { count: txCount } = await supabase
        .from('transactions' as any)
        .select('*', { count: 'exact', head: true });

      // Active accounts
      const { count: activeCount } = await supabase
        .from('hotspot_accounts' as any)
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      // Pending payments
      const { count: pendingCount } = await supabase
        .from('transactions' as any)
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      setStats({
        totalRevenue,
        todayRevenue,
        totalTransactions: txCount || 0,
        activeAccounts: activeCount || 0,
        pendingPayments: pendingCount || 0,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();

    // Real-time updates
    const channel = supabase
      .channel('financial-analytics')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'transactions' },
        () => fetchAnalytics()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const cards = [
    {
      title: "Total Revenue",
      value: `KES ${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      description: "All-time earnings",
    },
    {
      title: "Today's Revenue",
      value: `KES ${stats.todayRevenue.toLocaleString()}`,
      icon: TrendingUp,
      description: "Revenue generated today",
    },
    {
      title: "Total Transactions",
      value: stats.totalTransactions,
      icon: Activity,
      description: `${stats.pendingPayments} pending`,
    },
    {
      title: "Active Accounts",
      value: stats.activeAccounts,
      icon: Users,
      description: "Currently active users",
    },
  ];

  if (loading) {
    return <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map(i => (
        <Card key={i} className="animate-pulse">
          <CardHeader className="h-20 bg-muted" />
          <CardContent className="h-16 bg-muted/50" />
        </Card>
      ))}
    </div>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">
                {card.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};