'use client';
import { useEffect, useState } from 'react';
import { analyticsAPI, userAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Video, TrendingUp, Award, Loader2, ShieldAlert, Trash2 } from 'lucide-react';
import { formatDateTime, getInitials, getScoreColor } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [dashRes, usersRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        userAPI.getAll(),
      ]);
      setData(dashRes.data);
      setUsers(usersRes.data.users);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Permanently delete this user?')) return;
    try {
      await userAPI.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success('User deleted');
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const handleRoleChange = async (id: string, role: string) => {
    try {
      await userAPI.updateUser(id, { role });
      setUsers((prev) => prev.map((u) => u._id === id ? { ...u, role } : u));
      toast.success('Role updated');
    } catch {
      toast.error('Failed to update role');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShieldAlert className="h-6 w-6 text-primary" />
        <div>
          <h2 className="text-2xl font-bold">Admin Panel</h2>
          <p className="text-muted-foreground text-sm">Platform overview and user management</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Users', value: stats.totalUsers ?? 0, icon: Users, color: 'text-blue-500' },
          { label: 'Total Interviews', value: stats.totalInterviews ?? 0, icon: Video, color: 'text-green-500' },
          { label: 'Completion Rate', value: `${stats.completionRate ?? 0}%`, icon: TrendingUp, color: 'text-purple-500' },
          { label: 'Avg Score', value: `${stats.averageScore ?? 0}%`, icon: Award, color: 'text-orange-500' },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="text-3xl font-bold mt-1">{s.value}</p>
                </div>
                <div className={`p-3 rounded-full bg-muted ${s.color}`}>
                  <s.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
          <TabsTrigger value="byType">By Interview Type</TabsTrigger>
          <TabsTrigger value="top">Top Candidates</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>All Users</CardTitle>
              <CardDescription>Manage platform users and their roles</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {users.map((u) => (
                  <div key={u._id} className="flex items-center gap-4 p-3 rounded-lg border">
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarImage src={u.avatar} />
                      <AvatarFallback className="text-xs">{getInitials(u.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{u.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="secondary" className="capitalize text-xs">{u.role}</Badge>
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="text-xs border rounded px-2 py-1 bg-background"
                      >
                        <option value="candidate">Candidate</option>
                        <option value="interviewer">Interviewer</option>
                        <option value="admin">Admin</option>
                      </select>
                      <Badge variant={u.isActive ? 'secondary' : 'destructive'} className="text-xs">
                        {u.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button
                        variant="ghost" size="icon"
                        className="text-destructive hover:text-destructive h-7 w-7"
                        onClick={() => handleDeleteUser(u._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="byType" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Interviews by Type</CardTitle></CardHeader>
            <CardContent>
              {data?.interviewsByType?.length > 0 ? (
                <div className="space-y-3">
                  {data.interviewsByType.map((item: any) => (
                    <div key={item._id} className="flex items-center justify-between p-3 border rounded-lg">
                      <span className="font-medium capitalize">{item._id}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">{item.count} interviews</span>
                        {item.avgScore > 0 && (
                          <span className={`text-sm font-bold ${getScoreColor(item.avgScore)}`}>
                            Avg: {item.avgScore}%
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">No data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="top" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Top Performing Candidates</CardTitle></CardHeader>
            <CardContent>
              {data?.topCandidates?.length > 0 ? (
                <div className="space-y-3">
                  {data.topCandidates.map((candidate: any, i: number) => (
                    <div key={candidate._id} className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{candidate.name}</p>
                        <p className="text-xs text-muted-foreground">{candidate.email}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`font-bold ${getScoreColor(candidate.averageScore)}`}>
                          {candidate.averageScore}%
                        </p>
                        <p className="text-xs text-muted-foreground">{candidate.interviewCount} interviews</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">No candidate data yet</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
