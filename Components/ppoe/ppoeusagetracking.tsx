import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, Upload, Activity } from "lucide-react";

export function PPPoEUsageTracking() {
  const [usageLogs, setUsageLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsageLogs();

    const channel = supabase
      .channel('pppoe-usage-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pppoe_usage_logs' }, () => {
        fetchUsageLogs();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchUsageLogs = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('pppoe_usage_logs')
      .select(`
        *,
        pppoe_users (
          username,
          full_name
        )
      `)
      .order('created_at', { ascending: false })
      .limit(50);
    
    setUsageLogs(data || []);
    setLoading(false);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (start: string, end: string | null) => {
    const startDate = new Date(start);
    const endDate = end ? new Date(end) : new Date();
    const duration = Math.floor((endDate.getTime() - startDate.getTime()) / 1000 / 60);
    return `${duration} min`;
  };

  if (loading) {
    return <div className="text-center py-4">Loading usage logs...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          User Bandwidth Usage
        </CardTitle>
      </CardHeader>
      <CardContent>
        {usageLogs.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No usage logs found</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Session Start</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>
                    <div className="flex items-center gap-1">
                      <Download className="h-4 w-4" />
                      Download
                    </div>
                  </TableHead>
                  <TableHead>
                    <div className="flex items-center gap-1">
                      <Upload className="h-4 w-4" />
                      Upload
                    </div>
                  </TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usageLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{log.pppoe_users?.full_name || 'N/A'}</div>
                        <div className="text-sm text-muted-foreground">{log.pppoe_users?.username}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {new Date(log.session_start).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      {formatDuration(log.session_start, log.session_end)}
                    </TableCell>
                    <TableCell>{formatBytes(log.bytes_downloaded)}</TableCell>
                    <TableCell>{formatBytes(log.bytes_uploaded)}</TableCell>
                    <TableCell>
                      <Badge variant={log.session_end ? "secondary" : "default"}>
                        {log.session_end ? "Ended" : "Active"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}