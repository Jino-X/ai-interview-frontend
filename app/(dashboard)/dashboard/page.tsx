'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { analyticsAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Video, Code2, FileText, Brain, TrendingUp, Users,
  ArrowRight, Calendar, Clock, Award, Plus, Loader2,
} from 'lucide-react';
import { formatDateTime, getScoreColor, getInitials } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user?.role === 'admin') {
          const { data } = await analyticsAPI.getDashboard();
          setStats(data);
        } else if (user?.role === 'interviewer') {
          const { data } = await analyticsAPI.getInterviewer();
          setStats(data);
        } else {
          const { data } = await analyticsAPI.getCandidate();
          setStats(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchStats();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const statCards = user?.role === 'candidate'
    ? [
        { label: 'Total Interviews', value: stats?.stats?.total || 0, icon: Video, color: 'text-blue-500' },
        { label: 'Completed', value: stats?.stats?.completed || 0, icon: Award, color: 'text-green-500' },
        { label: 'Avg Score', value: `${stats?.stats?.averageScore || 0}%`, icon: TrendingUp, color: 'text-purple-500' },
        { label: 'Submissions', value: stats?.stats?.totalSubmissions || 0, icon: Code2, color: 'text-orange-500' },
      ]
    : user?.role === 'interviewer'
    ? [
        { label: 'Total Interviews', value: stats?.stats?.total || 0, icon: Video, color: 'text-blue-500' },
        { label: 'Completed', value: stats?.stats?.completed || 0, icon: Award, color: 'text-green-500' },
        { label: 'In Progress', value: stats?.stats?.inProgress || 0, icon: Clock, color: 'text-yellow-500' },
        { label: 'Avg Score', value: `${stats?.stats?.averageScore || 0}%`, icon: TrendingUp, color: 'text-purple-500' },
      ]
    : [
        { label: 'Total Users', value: stats?.stats?.totalUsers || 0, icon: Users, color: 'text-blue-500' },
        { label: 'Total Interviews', value: stats?.stats?.totalInterviews || 0, icon: Video, color: 'text-green-500' },
        { label: 'Completion Rate', value: `${stats?.stats?.completionRate || 0}%`, icon: TrendingUp, color: 'text-purple-500' },
        { label: 'Avg Score', value: `${stats?.stats?.averageScore || 0}%`, icon: Award, color: 'text-orange-500' },
      ];

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h2>
          <p className="text-muted-foreground mt-1">
            {user?.role === 'candidate'
              ? "Track your interview progress and improve your skills."
              : user?.role === 'interviewer'
              ? "Manage your interviews and evaluate candidates."
              : "Platform overview and system analytics."}
          </p>
        </div>
        {(user?.role === 'interviewer' || user?.role === 'admin') && (
          <Link href="/dashboard/interviews/new">
            <Button className="shrink-0">
              <Plus className="mr-2 h-4 w-4" /> New Interview
            </Button>
          </Link>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full bg-muted ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-3">
        {user?.role === 'candidate' && (
          <>
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <Link href="/dashboard/resume">
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900">
                    <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Upload Resume</p>
                    <p className="text-sm text-muted-foreground">AI parses your skills</p>
                  </div>
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Link>
            </Card>
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <Link href="/dashboard/interviews">
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900">
                    <Video className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="font-semibold">My Interviews</p>
                    <p className="text-sm text-muted-foreground">View scheduled sessions</p>
                  </div>
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Link>
            </Card>
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <Link href="/dashboard/analytics">
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900">
                    <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="font-semibold">My Performance</p>
                    <p className="text-sm text-muted-foreground">AI feedback & scores</p>
                  </div>
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Link>
            </Card>
          </>
        )}
        {(user?.role === 'interviewer' || user?.role === 'admin') && (
          <>
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <Link href="/dashboard/interviews/new">
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900">
                    <Plus className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Create Interview</p>
                    <p className="text-sm text-muted-foreground">Set up new session</p>
                  </div>
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Link>
            </Card>
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <Link href="/dashboard/questions">
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900">
                    <Code2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Question Bank</p>
                    <p className="text-sm text-muted-foreground">Manage questions</p>
                  </div>
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Link>
            </Card>
            <Card className="hover:border-primary/50 transition-colors cursor-pointer">
              <Link href="/dashboard/analytics">
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900">
                    <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Analytics</p>
                    <p className="text-sm text-muted-foreground">Performance insights</p>
                  </div>
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Link>
            </Card>
          </>
        )}
      </div>

      {/* Recent interviews */}
      {stats?.recentInterviews?.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Interviews</CardTitle>
              <CardDescription>Your latest interview sessions</CardDescription>
            </div>
            <Link href="/dashboard/interviews">
              <Button variant="ghost" size="sm">View all <ArrowRight className="ml-1 h-4 w-4" /></Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentInterviews.slice(0, 5).map((interview: any) => (
                <div key={interview._id} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Video className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{interview.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {interview.interviewer?.name || interview.candidate?.name} · {formatDateTime(interview.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {interview.overallScore > 0 && (
                      <span className={`text-sm font-semibold ${getScoreColor(interview.overallScore)}`}>
                        {interview.overallScore}%
                      </span>
                    )}
                    <Badge variant={
                      interview.status === 'completed' ? 'success' :
                      interview.status === 'in-progress' ? 'warning' : 'secondary'
                    } className="capitalize text-xs">
                      {interview.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skills (candidate) */}
      {user?.role === 'candidate' && (user?.skills?.length ?? 0) > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your Skills</CardTitle>
            <CardDescription>Extracted from your resume via AI</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(user.skills ?? []).map((skill) => (
                <Badge key={skill} variant="secondary">{skill}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
