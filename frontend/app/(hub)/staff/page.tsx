"use client";

import { Pencil, Plus } from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { canManageStaff } from "@/lib/rbac";
import type { Staff, StaffPayload } from "@/types/domain";

type Role = { id: number; name: string; code: string; power_level: number };

function roleBadge(powerLevel: number) {
  if (powerLevel >= 99) return "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400";
  if (powerLevel >= 50) return "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400";
  return "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
}

function initials(first: string, last: string) {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

const EMPTY_FORM: StaffPayload = {
  employee_code: "",
  first_name: "",
  last_name: "",
  password: "",
  role_id: 0,
};

type StaffForm = StaffPayload;

export default function StaffPage() {
  const { user } = useAuth();
  const [staff, setStaff] = useState<Staff[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<StaffForm>(EMPTY_FORM);

  const load = useCallback(async () => {
    if (!canManageStaff(user)) return;
    setLoading(true);
    try {
      const [staffData, roleData] = await Promise.all([api.staff(), api.roles()]);
      setStaff(staffData);
      setRoles(roleData);
      setForm((prev) => ({ ...prev, role_id: prev.role_id || roleData[0]?.id || 0 }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load staff");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { void load(); }, [load]);

  const stats = useMemo(
    () => ({
      active: staff.filter((m) => m.is_active).length,
      inactive: staff.filter((m) => !m.is_active).length,
      transactions: staff.reduce((s, m) => s + m.transaction_count, 0),
    }),
    [staff],
  );

  const toggleActive = async (member: Staff) => {
    try {
      await api.updateStaff(member.id, { is_active: !member.is_active });
      toast.success(member.is_active ? "Employee deactivated" : "Employee reactivated");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const openCreateDialog = () => {
    setEditingStaff(null);
    setForm({ ...EMPTY_FORM, role_id: roles[0]?.id || 0 });
    setDialogOpen(true);
  };

  const openEditDialog = (member: Staff) => {
    setEditingStaff(member);
    setForm({
      employee_code: member.employee_code,
      first_name: member.first_name,
      last_name: member.last_name,
      password: "",
      role_id: member.role_id,
    });
    setDialogOpen(true);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingStaff) {
        await api.updateStaff(editingStaff.id, {
          employee_code: form.employee_code,
          first_name: form.first_name,
          last_name: form.last_name,
          role_id: form.role_id,
          ...(form.password ? { password: form.password } : {}),
        });
        toast.success("Employee updated");
      } else {
        await api.createStaff(form);
        toast.success("Employee created");
      }
      setDialogOpen(false);
      setEditingStaff(null);
      setForm({ ...EMPTY_FORM, role_id: roles[0]?.id || 0 });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (!canManageStaff(user)) {
    return (
      <div className="grid h-full place-items-center p-4 text-center">
        <Card className="max-w-md p-8">
          <h1 className="text-xl font-bold">Staff management is admin-only</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This page creates credentials, assigns roles, and soft-deactivates employees without breaking transaction history.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0 border-b bg-background/70 px-4 py-4 backdrop-blur-sm md:px-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Staff</h1>
            <p className="text-sm text-muted-foreground">
              Credentials, roles, and transaction ownership.
            </p>
          </div>
          <Button size="sm" onClick={openCreateDialog}>
            <Plus className="h-4 w-4" /> Employee
          </Button>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { label: "Active staff", value: stats.active },
            { label: "Inactive", value: stats.inactive },
            { label: "Total transactions", value: stats.transactions },
          ].map(({ label, value }) => (
            <Card key={label} className="p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-black tabular-nums">{value}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Staff grid */}
      <div className="min-h-0 flex-1 overflow-auto p-4 md:p-6">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)
            : staff.map((member) => (
                <Card
                  key={member.id}
                  data-staff-code={member.employee_code}
                  className={cn("transition-opacity", !member.is_active && "opacity-60")}
                >
                  <CardHeader className="flex flex-row items-start gap-3 space-y-0 pb-3 pt-4 px-4">
                    <Avatar className="h-12 w-12 shrink-0 border border-border/60">
                      <AvatarFallback className="text-sm font-bold bg-muted">
                        {initials(member.first_name, member.last_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold leading-tight">
                            {member.first_name} {member.last_name}
                          </p>
                          <p className="font-mono text-xs text-muted-foreground">{member.employee_code}</p>
                        </div>
                        <span
                          className={cn(
                            "shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold",
                            roleBadge(member.power_level)
                          )}
                        >
                          {member.role_name}
                        </span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="px-4 pb-4">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg bg-muted/50 p-2.5">
                        <p className="text-[10px] text-muted-foreground">Power level</p>
                        <p className="text-lg font-black tabular-nums">{member.power_level}</p>
                      </div>
                      <div className="rounded-lg bg-muted/50 p-2.5">
                        <p className="text-[10px] text-muted-foreground">Transactions</p>
                        <p className="text-lg font-black tabular-nums">{member.transaction_count}</p>
                      </div>
                    </div>

                    <Separator className="my-3" />

                    <div className="flex items-center justify-between gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Edit ${member.employee_code}`}
                        onClick={() => openEditDialog(member)}
                      >
                        <Pencil className="h-4 w-4" /> Edit
                      </Button>
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`active-${member.id}`} className="text-sm font-medium cursor-pointer">
                          {member.is_active ? "Active" : "Inactive"}
                        </Label>
                        <Switch
                          id={`active-${member.id}`}
                          checked={member.is_active}
                          onCheckedChange={() => toggleActive(member)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
        </div>
      </div>

      {/* Create/edit staff dialog */}
      <Dialog open={dialogOpen} onOpenChange={(v) => { if (!v) { setDialogOpen(false); setEditingStaff(null); } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingStaff ? "Edit Employee" : "Create Employee Credentials"}</DialogTitle>
            <DialogDescription>
              {editingStaff ? "Update profile, role, credentials, and access level." : "New login for the back-office dashboard."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="s-code">Employee Code</Label>
                <Input
                  id="s-code"
                  value={form.employee_code}
                  placeholder="KT001"
                  onChange={(e) => setForm({ ...form, employee_code: e.target.value })}
                  required={!editingStaff}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-pwd">Password</Label>
                <Input
                  id="s-pwd"
                  type="password"
                  value={form.password}
                  placeholder="••••••••"
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editingStaff}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-first">First Name</Label>
                <Input
                  id="s-first"
                  value={form.first_name}
                  placeholder="Kenji"
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-last">Last Name</Label>
                <Input
                  id="s-last"
                  value={form.last_name}
                  placeholder="Tanaka"
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="s-role">Role</Label>
                <Select
                  value={String(form.role_id)}
                  onValueChange={(v) => setForm({ ...form, role_id: Number(v) })}
                >
                  <SelectTrigger id="s-role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={String(role.id)}>
                        {role.name} · level {role.power_level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); setEditingStaff(null); }}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editingStaff ? "Save Employee" : "Create Employee"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
