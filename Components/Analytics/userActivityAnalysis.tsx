import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, eachDayOfInterval } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, UserCheck, UserX, Clock } from "lucide-react";

interface UserActivityAnalyticsProps {
  filters: {
    dateRange: { from: Date; to: Date };
    stationId?: string;
    userType?: string;
  };
}

export const UserActivityAnalytics = ({ filters }: UserActivityAnalyticsProps) => {
  const [loading, setLoading] = useState(true);
  const [activityData, setActivityData] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    avgSessionDuration: 0,
  });

  useEffect(() => {
    fetchUserActivity();
  }, [filters]);

  const fetchUserActivity = async () => {
    try {
      setLoading(true);

      // Fetch hotspot accounts
      let hotspotQuery = supabase.from("hotspot_accounts").select("*, stations(*)");
      if (filters.stationId) {
        hotspotQuery = hotspotQuery.eq("station_id", filters.stationId);
      }

      // Fetch PPPoE users
      let pppoeQuery = supabase.from("pppoe_users").select("*, stations(*)");
      if (filters.stationId) {
        pppoeQuery = pppoeQuery.eq("station_id", filters.stationId);
      }

      const [{ data: hotspotAccounts }, { data: pppoeUsers }] = await Promise.all([
        filters.userType === "pppoe" ? { data: [] } : hotspotQuery,
        filters.userType === "hotspot" ? { data: [] } : pppoeQuery,
      ]);

      const allUsers = [
        ...(hotspotAccounts || []).map((a) => ({ ...a, type: "hotspot" })),
        ...(pppoeUsers || []).map((u) => ({ ...u, type: "pppoe" })),
      ];

      // Daily user counts
      const days = eachDayOfInterval({
        start: filters.dateRange.from,
        end: filters.dateRange.to,
      });

      const chartData = days.map((day) => {
        const dayStr = format(day, "yyyy-MM-dd");
        const usersOnDay = allUsers.filter(
          (u) => format(new Date(u.created_at || u.generated_at), "yyyy-MM-dd") <= dayStr
        );
        const activeOnDay = usersOnDay.filter((u) => u.status === "active").length;

        return {
          date: format(day, "MMM dd"),
          total: usersOnDay.length,
          active: activeOnDay,
        };
      });

      setActivityData(chartData);

      // Calculate stats
      const activeCount = allUsers.filter((u) => u.status === "active").length;
      const inactiveCount = allUsers.length - activeCount;

      setStats({
        totalUsers: allUsers.length,
        activeUsers: activeCount,
        inactiveUsers: inactiveCount,
        avgSessionDuration: 45, // Mock data - would come from session tracking
      });
    } catch (error) {
      console.error("Error fetching user activity:", error);
    } finally {
      setLoading(false);
    }
  };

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
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{stats.totalUsers}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold">{stats.activeUsers}</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Inactive Users</p>
                <p className="text-2xl font-bold">{stats.inactiveUsers}</p>
              </div>
              <UserX className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Session</p>
                <p className="text-2xl font-bold">{stats.avgSessionDuration} min</p>
              </div>
              <Clock className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Growth & Activity</CardTitle>
          <CardDescription>Total and active users over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              total: {
                label: "Total Users",
                color: "hsl(var(--primary))",
              },
              active: {
                label: "Active Users",
                color: "hsl(var(--secondary))",
              },
            }}
            className="h-[400px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={2} name="Total Users" />
                <Line type="monotone" dataKey="active" stroke="hsl(var(--secondary))" strokeWidth={2} name="Active Users" />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
};