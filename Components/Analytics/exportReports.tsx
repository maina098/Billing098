import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { FileDown, FileSpreadsheet, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ExportReportsProps {
  filters: any;
}

export const ExportReports = ({ filters }: ExportReportsProps) => {
  const [loading, setLoading] = useState(false);
  const [selectedSections, setSelectedSections] = useState({
    revenue: true,
    users: true,
    bandwidth: true,
    transactions: true,
  });

  const handleExport = async (format: "pdf" | "excel") => {
    try {
      setLoading(true);

      // Fetch data based on selected sections
      const dataToExport: any = {};

      if (selectedSections.revenue || selectedSections.transactions) {
        let query = supabase
          .from("transactions")
          .select("*, stations(*)")
          .eq("status", "completed")
          .gte("created_at", filters.dateRange.from.toISOString())
          .lte("created_at", filters.dateRange.to.toISOString());

        if (filters.stationId) {
          query = query.eq("stations.id", filters.stationId);
        }

        const { data } = await query;
        dataToExport.transactions = data;
      }

      if (selectedSections.users) {
        const [{ data: hotspotAccounts }, { data: pppoeUsers }] = await Promise.all([
          supabase.from("hotspot_accounts").select("*, stations(*)"),
          supabase.from("pppoe_users").select("*, stations(*)"),
        ]);
        dataToExport.users = { hotspot: hotspotAccounts, pppoe: pppoeUsers };
      }

      // Call edge function to generate report
      const { data, error } = await supabase.functions.invoke("generate-report", {
        body: {
          format,
          filters,
          sections: selectedSections,
          data: dataToExport,
        },
      });

      if (error) throw error;

      // Download the file
      const blob = new Blob([data], {
        type: format === "pdf" ? "application/pdf" : "application/vnd.ms-excel",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `analytics-report-${new Date().toISOString().split("T")[0]}.${
        format === "pdf" ? "pdf" : "xlsx"
      }`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(`Report exported as ${format.toUpperCase()}`);
    } catch (error: any) {
      console.error("Error exporting report:", error);
      toast.error("Failed to export report: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Export Reports</CardTitle>
        <CardDescription>Download analytics data in PDF or Excel format</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Label>Select sections to include:</Label>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="revenue"
                checked={selectedSections.revenue}
                onCheckedChange={(checked) =>
                  setSelectedSections({ ...selectedSections, revenue: checked as boolean })
                }
              />
              <label htmlFor="revenue" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Revenue Analytics
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="users"
                checked={selectedSections.users}
                onCheckedChange={(checked) =>
                  setSelectedSections({ ...selectedSections, users: checked as boolean })
                }
              />
              <label htmlFor="users" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                User Activity
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="bandwidth"
                checked={selectedSections.bandwidth}
                onCheckedChange={(checked) =>
                  setSelectedSections({ ...selectedSections, bandwidth: checked as boolean })
                }
              />
              <label htmlFor="bandwidth" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Bandwidth Usage
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="transactions"
                checked={selectedSections.transactions}
                onCheckedChange={(checked) =>
                  setSelectedSections({ ...selectedSections, transactions: checked as boolean })
                }
              />
              <label htmlFor="transactions" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Transaction Details
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button onClick={() => handleExport("pdf")} disabled={loading} className="flex-1">
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileDown className="mr-2 h-4 w-4" />
            )}
            Export as PDF
          </Button>
          <Button onClick={() => handleExport("excel")} disabled={loading} variant="outline" className="flex-1">
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="mr-2 h-4 w-4" />
            )}
            Export as Excel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};