import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Filter } from "lucide-react";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface AnalyticsFiltersProps {
  filters: {
    dateRange: { from: Date; to: Date };
    stationId?: string;
    userType?: string;
    paymentMethod?: string;
  };
  onFiltersChange: (filters: any) => void;
}

export const AnalyticsFilters = ({ filters, onFiltersChange }: AnalyticsFiltersProps) => {
  const [stations, setStations] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState(filters.dateRange);

  useEffect(() => {
    fetchStations();
  }, []);

  const fetchStations = async () => {
    const { data } = await supabase.from("stations").select("*");
    setStations(data || []);
  };

  const handleDateRangeChange = (range: { from: Date; to: Date }) => {
    setDateRange(range);
    onFiltersChange({ ...filters, dateRange: range });
  };

  const handleQuickRange = (days: number) => {
    const to = new Date();
    const from = new Date(new Date().setDate(to.getDate() - days));
    handleDateRangeChange({ from, to });
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold">Filters</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="space-y-2">
            <Label>Date Range</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(dateRange.from, "MMM dd")} - {format(dateRange.to, "MMM dd")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <div className="p-3 border-b space-y-2">
                  <Button variant="outline" size="sm" className="w-full" onClick={() => handleQuickRange(7)}>
                    Last 7 days
                  </Button>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => handleQuickRange(30)}>
                    Last 30 days
                  </Button>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => handleQuickRange(90)}>
                    Last 90 days
                  </Button>
                </div>
                <Calendar
                  mode="range"
                  selected={{ from: dateRange.from, to: dateRange.to }}
                  onSelect={(range: any) => range?.from && range?.to && handleDateRangeChange(range)}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>Station</Label>
            <Select
              value={filters.stationId || "all"}
              onValueChange={(value) =>
                onFiltersChange({ ...filters, stationId: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Stations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stations</SelectItem>
                {stations.map((station) => (
                  <SelectItem key={station.id} value={station.id}>
                    {station.station_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>User Type</Label>
            <Select
              value={filters.userType || "all"}
              onValueChange={(value) =>
                onFiltersChange({ ...filters, userType: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Users" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="hotspot">Hotspot Users</SelectItem>
                <SelectItem value="pppoe">PPPoE Users</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Payment Method</Label>
            <Select
              value={filters.paymentMethod || "all"}
              onValueChange={(value) =>
                onFiltersChange({ ...filters, paymentMethod: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Methods" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="mpesa">M-Pesa</SelectItem>
                <SelectItem value="equity">Equity Bank</SelectItem>
                <SelectItem value="coop">Co-op Bank</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="invisible">Action</Label>
            <Button
              variant="outline"
              className="w-full"
              onClick={() =>
                onFiltersChange({
                  dateRange: {
                    from: new Date(new Date().setDate(new Date().getDate() - 30)),
                    to: new Date(),
                  },
                })
              }
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};