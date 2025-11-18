import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, eachDayOfInterval, startOfDay } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, DollarSign, Receipt } from "lucide-react";

interface RevenueAnalyticsProps {
  filters: {
    dateRange: { from: Date; to: Date };
    stationId?: string;
    paymentMethod?: string;
  };
}

export const RevenueAnalytics = ({ filters }: RevenueAnalyticsProps) => {
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [paymentMethodData, setPaymentMethodData] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    averageTransaction: 0,
    growth: 0,
    transactionCount: 0,
  });

  useEffect(() => {
    fetchRevenueData();
  }, [filters]);

  const fetchRevenueData = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from("transactions")
        .select("*, stations(*)")
        .eq("status", "completed")
        .gte("created_at", filters.dateRange.from.toISOString())
        .lte("created_at", filters.dateRange.to.toISOString());

      if (filters.stationId) {
        query = query.eq("stations.id", filters.stationId);
      }
      if (filters.paymentMethod) {
        query = query.eq("payment_method", filters.paymentMethod);
      }

      const { data: transactions } = await query;

      // Daily revenue aggregation
      const dailyRevenue = new Map();
      const paymentMethods = new Map();

      transactions?.forEach((transaction) => {
        const day = format(new Date(transaction.created_at), "MMM dd");
        dailyRevenue.set(day, (dailyRevenue.get(day) || 0) + Number(transaction.amount));
        
        const method = transaction.payment_method;
        paymentMethods.set(method, (paymentMethods.get(method) || 0) + Number(transaction.amount));
      });

      // Fill in missing days with 0
      const days = eachDayOfInterval({
        start: filters.dateRange.from,
        end: filters.dateRange.to,
      });

      const chartData = days.map((day) => ({
        date: format(day, "MMM dd"),
        revenue: dailyRevenue.get(format(day, "MMM dd")) || 0,
      }));

      setRevenueData(chartData);

      const paymentData = Array.from(paymentMethods.entries()).map(([method, amount]) => ({
        name: method,
        value: amount,
      }));
      setPaymentMethodData(paymentData);

      // Calculate stats
      const total = transactions?.reduce((sum, t) => sum + Number(t.amount), 0) || 0;
      const count = transactions?.length || 0;
      const avg = count > 0 ? total / count : 0;

      // Calculate growth (compare first half vs second half)
      const midpoint = Math.floor(chartData.length / 2);
      const firstHalf = chartData.slice(0, midpoint).reduce((sum, d) => sum + d.revenue, 0);
      const secondHalf = chartData.slice(midpoint).reduce((sum, d) => sum + d.revenue, 0);
      const growth = firstHalf > 0 ? ((secondHalf - firstHalf) / firstHalf) * 100 : 0;

      setStats({
        totalRevenue: total,
        averageTransaction: avg,
        growth,
        transactionCount: count,
      });
    } catch (error) {
      console.error("Error fetching revenue data:", error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ["hsl(var(--primary))", "hsl(var(--secondary))", "hsl(var(--accent))", "hsl(var(--muted))"];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">KES {stats.totalRevenue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Transactions</p>
                <p className="text-2xl font-bold">{stats.transactionCount}</p>
              </div>
              <Receipt className="h-8 w-8 text-secondary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Transaction</p>
                <p className="text-2xl font-bold">KES {stats.averageTransaction.toFixed(0)}</p>
              </div>
              <Receipt className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Growth Rate</p>
                <p className="text-2xl font-bold flex items-center gap-2">
                  {stats.growth.toFixed(1)}%
                  {stats.growth >= 0 ? (
                    <TrendingUp className="h-5 w-5 text-green-500" />
                  ) : (
                    <TrendingDown className="h-5 w-5 text-red-500" />
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Daily Revenue Trend</CardTitle>
            <CardDescription>Revenue over the selected period</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                revenue: {
                  label: "Revenue",
                  color: "hsl(var(--primary))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue by Payment Method</CardTitle>
            <CardDescription>Distribution of payment methods</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                value: {
                  label: "Amount",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMethodData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="hsl(var(--primary))"
                    dataKey="value"
                  >
                    {paymentMethodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};