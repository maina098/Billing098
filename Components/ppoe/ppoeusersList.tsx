import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { CreditCard } from "lucide-react";
import { useState } from "react";
import { PaymentMethodDialog } from "@/components/payments/PaymentMethodDialog";

interface PPPoEUsersListProps {
  users: any[];
  loading: boolean;
  onUpdate: () => void;
}

export function PPPoEUsersList({ users, loading, onUpdate }: PPPoEUsersListProps) {
  const [paymentDialog, setPaymentDialog] = useState<{
    open: boolean;
    user?: any;
  }>({ open: false });

  if (loading) {
    return <div className="text-center py-8">Loading users...</div>;
  }

  if (users.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No users found</div>;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>No.</TableHead>
            <TableHead>Username</TableHead>
            <TableHead>Password</TableHead>
            <TableHead>Station</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Client Info</TableHead>
            <TableHead>Expiry Date</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user, index) => (
            <TableRow key={user.id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell className="font-medium">{user.username}</TableCell>
              <TableCell className="font-mono text-sm">{user.password}</TableCell>
              <TableCell>{user.stations?.station_name || 'N/A'}</TableCell>
              <TableCell>{user.pppoe_plans?.plan_name || 'N/A'}</TableCell>
              <TableCell>
                <div className="text-sm">
                  <div className="font-medium">{user.full_name}</div>
                  <div className="text-muted-foreground">{user.phone_number}</div>
                  <div className="text-muted-foreground text-xs">{user.location}</div>
                </div>
              </TableCell>
              <TableCell>
                {user.expiry_date ? (
                  <div className="text-sm">
                    {new Date(user.expiry_date) > new Date() ? (
                      <Badge variant="default">
                        {format(new Date(user.expiry_date), 'dd/MM/yyyy HH:mm')}
                      </Badge>
                    ) : (
                      <Badge variant="destructive">Expired</Badge>
                    )}
                  </div>
                ) : (
                  <span className="text-muted-foreground text-sm">Not set</span>
                )}
              </TableCell>
              <TableCell className="text-sm">
                {format(new Date(user.created_at), 'dd/MM/yyyy HH:mm')}
              </TableCell>
              <TableCell>
                <Badge 
                  variant={
                    user.status === 'active' 
                      ? 'default' 
                      : user.status === 'suspended'
                      ? 'destructive'
                      : 'secondary'
                  }
                >
                  {user.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge 
                  variant={user.payment_status === 'paid' ? 'default' : 'outline'}
                >
                  {user.payment_status || 'unpaid'}
                </Badge>
              </TableCell>
              <TableCell>
                {user.payment_status !== 'paid' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPaymentDialog({ open: true, user })}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {paymentDialog.user && (
        <PaymentMethodDialog
          open={paymentDialog.open}
          onOpenChange={(open) => setPaymentDialog({ open })}
          planId={paymentDialog.user.plan_id || ''}
          planName={paymentDialog.user.pppoe_plans?.plan_name || 'Unknown Plan'}
          planType="pppoe"
          amount={paymentDialog.user.pppoe_plans?.amount || 0}
          accountId={paymentDialog.user.id}
          onSuccess={onUpdate}
        />
      )}
    </>
  );
}