import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Save, Plus, Trash2, Download, Shield, Key, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'staff';
  permissions: string[];
  created_at: string;
  last_login: string;
}

interface ActivityLog {
  id: string;
  user_email: string;
  action: string;
  details: string;
  ip_address: string;
  created_at: string;
}

interface SecuritySettings {
  session_timeout: number;
  two_factor_enabled: boolean;
  password_min_length: number;
  password_require_special: boolean;
  password_require_number: boolean;
  password_require_uppercase: boolean;
  max_login_attempts: number;
  lockout_duration: number;
}

const PERMISSIONS = [
  'manage_products',
  'manage_orders',
  'manage_customers',
  'manage_content',
  'manage_settings',
  'view_analytics',
];

export default function AdminSecurity() {
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>([]);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    session_timeout: 30,
    two_factor_enabled: false,
    password_min_length: 8,
    password_require_special: true,
    password_require_number: true,
    password_require_uppercase: true,
    max_login_attempts: 5,
    lockout_duration: 15,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [logFilter, setLogFilter] = useState('all');

  const [newUser, setNewUser] = useState({
    email: '',
    role: 'staff' as 'admin' | 'staff',
    permissions: [] as string[],
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (logFilter === 'all') {
      setFilteredLogs(activityLogs);
    } else {
      setFilteredLogs(activityLogs.filter((log) => log.action.includes(logFilter)));
    }
  }, [logFilter, activityLogs]);

  const loadData = async () => {
    try {
      // Load admin users (mock data)
      setAdminUsers([
        {
          id: '1',
          email: 'admin@mystore.mu',
          role: 'admin',
          permissions: PERMISSIONS,
          created_at: new Date().toISOString(),
          last_login: new Date().toISOString(),
        },
      ]);

      // Load activity logs (mock data)
      const mockLogs: ActivityLog[] = [
        {
          id: '1',
          user_email: 'admin@mystore.mu',
          action: 'product_created',
          details: 'Created product: Summer Dress',
          ip_address: '192.168.1.1',
          created_at: new Date().toISOString(),
        },
        {
          id: '2',
          user_email: 'admin@mystore.mu',
          action: 'order_updated',
          details: 'Updated order #1234 status to Shipped',
          ip_address: '192.168.1.1',
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '3',
          user_email: 'admin@mystore.mu',
          action: 'settings_updated',
          details: 'Updated site settings',
          ip_address: '192.168.1.1',
          created_at: new Date(Date.now() - 7200000).toISOString(),
        },
      ];
      setActivityLogs(mockLogs);
      setFilteredLogs(mockLogs);

      // Load security settings
      const { data: settings } = await supabase.from('site_settings').select('*').single();
      if (settings) {
        setSecuritySettings({
          session_timeout: settings.session_timeout || 30,
          two_factor_enabled: settings.two_factor_enabled || false,
          password_min_length: settings.password_min_length || 8,
          password_require_special: settings.password_require_special ?? true,
          password_require_number: settings.password_require_number ?? true,
          password_require_uppercase: settings.password_require_uppercase ?? true,
          max_login_attempts: settings.max_login_attempts || 5,
          lockout_duration: settings.lockout_duration || 15,
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load security data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({
          ...securitySettings,
          updated_at: new Date().toISOString(),
        })
        .eq('id', '1');

      if (error) throw error;
      toast.success('Security settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save security settings');
    } finally {
      setSaving(false);
    }
  };

  const handleAddUser = () => {
    if (!newUser.email) {
      toast.error('Email is required');
      return;
    }

    const user: AdminUser = {
      id: Date.now().toString(),
      email: newUser.email,
      role: newUser.role,
      permissions: newUser.role === 'admin' ? PERMISSIONS : newUser.permissions,
      created_at: new Date().toISOString(),
      last_login: '',
    };

    setAdminUsers([...adminUsers, user]);
    setDialogOpen(false);
    setNewUser({ email: '', role: 'staff', permissions: [] });
    toast.success('Admin user added successfully');
  };

  const handleDeleteUser = (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    setAdminUsers(adminUsers.filter((u) => u.id !== id));
    toast.success('User deleted successfully');
  };

  const exportLogs = () => {
    const csv = [
      ['Date', 'User', 'Action', 'Details', 'IP Address'],
      ...filteredLogs.map((log) => [
        format(new Date(log.created_at), 'yyyy-MM-dd HH:mm:ss'),
        log.user_email,
        log.action,
        log.details,
        log.ip_address,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `activity-logs-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    toast.success('Activity logs exported');
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Security & Access</h1>
            <p className="text-gray-600 mt-1">
              Manage admin users, permissions, and security settings
            </p>
          </div>
          <Button onClick={handleSaveSettings} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-3">
            <TabsTrigger value="users">Admin Users</TabsTrigger>
            <TabsTrigger value="logs">Activity Logs</TabsTrigger>
            <TabsTrigger value="settings">Security Settings</TabsTrigger>
          </TabsList>

          {/* Admin Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Admin Users ({adminUsers.length})</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">
                    Manage administrator and staff accounts
                  </p>
                </div>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add User
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Admin User</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          value={newUser.email}
                          onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                          placeholder="admin@example.com"
                        />
                      </div>

                      <div>
                        <Label htmlFor="role">Role</Label>
                        <Select
                          value={newUser.role}
                          onValueChange={(value: 'admin' | 'staff') =>
                            setNewUser({ ...newUser, role: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin (Full Access)</SelectItem>
                            <SelectItem value="staff">Staff (Custom Permissions)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {newUser.role === 'staff' && (
                        <div>
                          <Label>Permissions</Label>
                          <div className="space-y-2 mt-2">
                            {PERMISSIONS.map((perm) => (
                              <div key={perm} className="flex items-center space-x-2">
                                <input
                                  type="checkbox"
                                  id={perm}
                                  checked={newUser.permissions.includes(perm)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setNewUser({
                                        ...newUser,
                                        permissions: [...newUser.permissions, perm],
                                      });
                                    } else {
                                      setNewUser({
                                        ...newUser,
                                        permissions: newUser.permissions.filter((p) => p !== perm),
                                      });
                                    }
                                  }}
                                  className="rounded"
                                />
                                <Label htmlFor={perm} className="font-normal capitalize">
                                  {perm.replace(/_/g, ' ')}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <Button onClick={handleAddUser} className="w-full">
                        Add User
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium text-gray-600">Email</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-600">Role</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-600">
                          Last Login
                        </th>
                        <th className="text-right py-3 px-4 font-medium text-gray-600">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminUsers.map((user) => (
                        <tr key={user.id} className="border-b hover:bg-gray-50">
                          <td className="py-4 px-4">
                            <p className="font-medium text-gray-900">{user.email}</p>
                            <p className="text-xs text-gray-500">
                              {user.permissions.length} permissions
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`px-2 py-1 text-xs rounded ${
                                user.role === 'admin'
                                  ? 'bg-purple-100 text-purple-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-sm text-gray-600">
                            {user.last_login
                              ? format(new Date(user.last_login), 'MMM dd, yyyy HH:mm')
                              : 'Never'}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={user.role === 'admin'}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity Logs Tab */}
          <TabsContent value="logs" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Activity Logs ({filteredLogs.length})</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">
                    Track all admin actions and changes
                  </p>
                </div>
                <div className="flex space-x-3">
                  <Select value={logFilter} onValueChange={setLogFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Actions</SelectItem>
                      <SelectItem value="product">Products</SelectItem>
                      <SelectItem value="order">Orders</SelectItem>
                      <SelectItem value="settings">Settings</SelectItem>
                      <SelectItem value="user">Users</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" onClick={exportLogs}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {filteredLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded capitalize">
                            {log.action.replace(/_/g, ' ')}
                          </span>
                          <span className="text-sm text-gray-600">{log.user_email}</span>
                        </div>
                        <p className="text-gray-900 mt-2">{log.details}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span>{format(new Date(log.created_at), 'MMM dd, yyyy HH:mm:ss')}</span>
                          <span>IP: {log.ip_address}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  <CardTitle>Authentication Settings</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="session-timeout">Session Timeout (minutes)</Label>
                    <Input
                      id="session-timeout"
                      type="number"
                      value={securitySettings.session_timeout}
                      onChange={(e) =>
                        setSecuritySettings({
                          ...securitySettings,
                          session_timeout: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="max-attempts">Max Login Attempts</Label>
                    <Input
                      id="max-attempts"
                      type="number"
                      value={securitySettings.max_login_attempts}
                      onChange={(e) =>
                        setSecuritySettings({
                          ...securitySettings,
                          max_login_attempts: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="lockout">Lockout Duration (minutes)</Label>
                    <Input
                      id="lockout"
                      type="number"
                      value={securitySettings.lockout_duration}
                      onChange={(e) =>
                        setSecuritySettings({
                          ...securitySettings,
                          lockout_duration: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                    <p className="text-sm text-gray-500">Require 2FA for all admin accounts</p>
                  </div>
                  <Switch
                    checked={securitySettings.two_factor_enabled}
                    onCheckedChange={(checked) =>
                      setSecuritySettings({ ...securitySettings, two_factor_enabled: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Key className="h-5 w-5 text-blue-600" />
                  <CardTitle>Password Policy</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="min-length">Minimum Password Length</Label>
                  <Input
                    id="min-length"
                    type="number"
                    value={securitySettings.password_min_length}
                    onChange={(e) =>
                      setSecuritySettings({
                        ...securitySettings,
                        password_min_length: parseInt(e.target.value),
                      })
                    }
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <Label>Require Special Characters</Label>
                    <Switch
                      checked={securitySettings.password_require_special}
                      onCheckedChange={(checked) =>
                        setSecuritySettings({
                          ...securitySettings,
                          password_require_special: checked,
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <Label>Require Numbers</Label>
                    <Switch
                      checked={securitySettings.password_require_number}
                      onCheckedChange={(checked) =>
                        setSecuritySettings({
                          ...securitySettings,
                          password_require_number: checked,
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <Label>Require Uppercase Letters</Label>
                    <Switch
                      checked={securitySettings.password_require_uppercase}
                      onCheckedChange={(checked) =>
                        setSecuritySettings({
                          ...securitySettings,
                          password_require_uppercase: checked,
                        })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}