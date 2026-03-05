'use client';
import { useEffect, useState } from 'react';
import { analyticsAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, Video, Award, Code2, Users, Loader2, BarChart3 } from 'lucide-react';
import { getScoreColor, formatDateTime } from '@/lib/utils';

export default function AnalyticsPage() {
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        let res;
        if (user?.role === 'admin') res = await analyticsAPI.getDashboard();
        else if (user?.role === 'interviewer') res = await analyticsAPI.getInterviewer();
        else res = await analyticsAPI.getCandidate();
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetch();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) return <div className="text-muted-foreground">No analytics data available.</div>;

  const stats = data.stats || {};

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Analytics</h2>
        <p className="text-muted-foreground text-sm">Performance insights and detailed metrics</p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {user?.role === 'candidate' ? (
          <>
            <StatCard label="Interviews Taken" value={stats.total ?? 0} icon={Video} color="text-blue-500" />
            <StatCard label="Completed" value={stats.completed ?? 0} icon={Award} color="text-green-500" />
            <StatCard label="Avg Score" value={`${stats.averageScore ?? 0}%`} icon={TrendingUp} color="text-purple-500" />
            <StatCard label="Total Submissions" value={stats.totalSubmissions ?? 0} icon={Code2} color="text-orange-500" />
          </>
        ) : user?.role === 'interviewer' ? (
          <>
            <StatCard label="Total Interviews" value={stats.total ?? 0} icon={Video} color="text-blue-500" />
            <StatCard label="Completed" value={stats.completed ?? 0} icon={Award} color="text-green-500" />
            <StatCard label="Avg Score" value={`${stats.averageScore ?? 0}%`} icon={TrendingUp} color="text-purple-500" />
            <StatCard label="Unique Candidates" value={stats.uniqueCandidates ?? 0} icon={Users} color="text-orange-500" />
          </>
        ) : (
          <>
            <StatCard label="Total Users" value={stats.totalUsers ?? 0} icon={Users} color="text-blue-500" />
            <StatCard label="Total Interviews" value={stats.totalInterviews ?? 0} icon={Video} color="text-green-500" />
            <StatCard label="Completion Rate" value={`${stats.completionRate ?? 0}%`} icon={TrendingUp} color="text-purple-500" />
            <StatCard label="Avg Score" value={`${stats.averageScore ?? 0}%`} icon={Award} color="text-orange-500" />
          </>
        )}
      </div>

      <Tabs defaultValue="performance">
        <TabsList>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="interviews">Recent Interviews</TabsTrigger>
          {user?.role !== 'candidate' && <TabsTrigger value="candidates">Top Candidates</TabsTrigger>}
        </TabsList>

        <TabsContent value="performance" className="space-y-4 mt-4">
          {/* Score distribution */}
          {data.scoreDistribution && (
            <Card>
              <CardHeader>
                <CardTitle>Score Distribution</CardTitle>
                <CardDescription>Distribution of interview scores across all sessions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Excellent (80-100%)', key: 'excellent', color: 'bg-green-500' },
                  { label: 'Good (60-79%)', key: 'good', color: 'bg-blue-500' },
                  { label: 'Average (40-59%)', key: 'average', color: 'bg-yellow-500' },
                  { label: 'Poor (0-39%)', key: 'poor', color: 'bg-red-500' },
                ].map((item) => {
                  const val = data.scoreDistribution[item.key] ?? 0;
                  const total = Object.values(data.scoreDistribution as Record<string, number>).reduce((a, b) => a + b, 0);
                  const pct = total > 0 ? Math.round((val / total) * 100) : 0;
                  return (
                    <div key={item.key} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{item.label}</span>
                        <span className="text-muted-foreground">{val} ({pct}%)</span>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Skills (candidate) */}
          {user?.role === 'candidate' && (user?.skills?.length ?? 0) > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Your Skills</CardTitle>
                <CardDescription>From resume AI parsing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(user.skills ?? []).map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Interview types breakdown */}
          {data.interviewsByType && data.interviewsByType.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>By Interview Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {data.interviewsByType.map((item: any) => (
                    <div key={item._id} className="flex items-center justify-between py-1 border-b last:border-0">
                      <span className="capitalize text-sm font-medium">{item._id}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">{item.count} interviews</span>
                        {item.avgScore > 0 && (
                          <span className={`text-sm font-semibold ${getScoreColor(item.avgScore)}`}>
                            Avg: {item.avgScore}%
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="interviews" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Interview Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {data.recentInterviews?.length > 0 ? (
                <div className="space-y-3">
                  {data.recentInterviews.map((interview: any) => (
                    <div key={interview._id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">{interview.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {interview.candidate?.name || interview.interviewer?.name} · {formatDateTime(interview.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {interview.overallScore > 0 && (
                          <span className={`font-bold ${getScoreColor(interview.overallScore)}`}>
                            {interview.overallScore}%
                          </span>
                        )}
                        <Badge variant="secondary" className="capitalize text-xs">{interview.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">No interview history yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {user?.role !== 'candidate' && (
          <TabsContent value="candidates" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Candidates</CardTitle>
              </CardHeader>
              <CardContent>
                {data.topCandidates?.length > 0 ? (
                  <div className="space-y-3">
                    {data.topCandidates.map((candidate: any, i: number) => (
                      <div key={candidate._id} className="flex items-center gap-4 p-3 rounded-lg border">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{candidate.name}</p>
                          <p className="text-sm text-muted-foreground">{candidate.email}</p>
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
                  <p className="text-muted-foreground text-center py-8">No candidate data yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: any; icon: any; color: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
          </div>
          <div className={`p-3 rounded-full bg-muted ${color}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
