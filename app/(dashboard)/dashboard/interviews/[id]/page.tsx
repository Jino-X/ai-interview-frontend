'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { interviewAPI, submissionAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Video, Code2, ArrowLeft, Calendar, Clock, User,
  ExternalLink, Loader2, CheckCircle, Brain, Award,
} from 'lucide-react';
import { formatDateTime, getScoreColor, getInitials } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function InterviewDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const [interview, setInterview] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [intRes, subRes] = await Promise.all([
          interviewAPI.getById(id),
          submissionAPI.getByInterview(id),
        ]);
        setInterview(intRes.data.interview);
        setSubmissions(subRes.data.submissions);
      } catch {
        toast.error('Interview not found');
        router.push('/dashboard/interviews');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleStart = async () => {
    try {
      await interviewAPI.start(id);
      router.push(`/interview/${interview.roomId}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to start');
    }
  };

  const handleComplete = async () => {
    if (!confirm('Mark this interview as completed?')) return;
    try {
      const { data } = await interviewAPI.complete(id);
      setInterview(data.interview);
      toast.success('Interview completed!');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to complete');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!interview) return null;

  const statusVariant: Record<string, string> = {
    scheduled: 'secondary',
    'in-progress': 'warning',
    completed: 'success',
    cancelled: 'destructive',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link href="/dashboard/interviews">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-bold">{interview.title}</h2>
            <Badge variant={statusVariant[interview.status] as any} className="capitalize text-xs">
              {interview.status}
            </Badge>
            <Badge variant="outline" className="capitalize text-xs">{interview.type}</Badge>
          </div>
          {interview.description && (
            <p className="text-muted-foreground text-sm mt-1">{interview.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {interview.status === 'scheduled' && (
            <Button onClick={handleStart}>
              <Video className="mr-2 h-4 w-4" /> Start Session
            </Button>
          )}
          {interview.status === 'in-progress' && (
            <>
              <Link href={`/interview/${interview.roomId}`}>
                <Button><ExternalLink className="mr-2 h-4 w-4" /> Rejoin</Button>
              </Link>
              {(user?.role === 'interviewer' || user?.role === 'admin') && (
                <Button variant="outline" onClick={handleComplete}>
                  <CheckCircle className="mr-2 h-4 w-4" /> Complete
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Meta info */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {interview.interviewer && (
          <Card>
            <CardContent className="pt-4 flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={interview.interviewer.avatar} />
                <AvatarFallback className="text-xs">{getInitials(interview.interviewer.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Interviewer</p>
                <p className="text-sm font-medium truncate">{interview.interviewer.name}</p>
              </div>
            </CardContent>
          </Card>
        )}
        {interview.candidate && (
          <Card>
            <CardContent className="pt-4 flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={interview.candidate.avatar} />
                <AvatarFallback className="text-xs">{getInitials(interview.candidate.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Candidate</p>
                <p className="text-sm font-medium truncate">{interview.candidate.name}</p>
              </div>
            </CardContent>
          </Card>
        )}
        {interview.scheduledAt && (
          <Card>
            <CardContent className="pt-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Calendar className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Scheduled</p>
                <p className="text-sm font-medium">{formatDateTime(interview.scheduledAt)}</p>
              </div>
            </CardContent>
          </Card>
        )}
        {interview.overallScore > 0 && (
          <Card>
            <CardContent className="pt-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Award className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Overall Score</p>
                <p className={`text-xl font-bold ${getScoreColor(interview.overallScore)}`}>
                  {interview.overallScore}%
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Tabs defaultValue="questions">
        <TabsList>
          <TabsTrigger value="questions">Questions ({interview.questions?.length || 0})</TabsTrigger>
          <TabsTrigger value="submissions">Submissions ({submissions.length})</TabsTrigger>
          {interview.feedback && <TabsTrigger value="feedback">AI Feedback</TabsTrigger>}
        </TabsList>

        <TabsContent value="questions" className="mt-4 space-y-3">
          {interview.questions?.length > 0 ? (
            interview.questions.map((q: any, i: number) => (
              <Card key={q._id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{q.text}</p>
                      {q.description && (
                        <p className="text-xs text-muted-foreground mt-1">{q.description}</p>
                      )}
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline" className="text-xs capitalize">{q.type}</Badge>
                        <Badge variant="outline" className="text-xs capitalize">{q.difficulty}</Badge>
                        {q.timeLimit > 0 && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />{q.timeLimit}m
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No questions added to this interview.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="submissions" className="mt-4 space-y-3">
          {submissions.length > 0 ? (
            submissions.map((sub: any) => (
              <Card key={sub._id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Code2 className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-sm font-medium truncate">
                          {sub.question?.text || 'Question'}
                        </span>
                      </div>
                      {sub.code && (
                        <pre className="mt-2 text-xs bg-muted rounded-lg p-3 overflow-x-auto max-h-32 font-mono">
                          {sub.code.slice(0, 300)}{sub.code.length > 300 ? '...' : ''}
                        </pre>
                      )}
                      {sub.answer && (
                        <p className="mt-2 text-xs text-muted-foreground line-clamp-3">{sub.answer}</p>
                      )}
                      {sub.aiFeedback && (
                        <div className="mt-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                          <div className="flex items-center gap-1.5 mb-1">
                            <Brain className="h-3.5 w-3.5 text-blue-600" />
                            <span className="text-xs font-semibold text-blue-600">AI Feedback</span>
                          </div>
                          <p className="text-xs text-muted-foreground">{sub.aiFeedback}</p>
                        </div>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      {sub.aiScore != null && (
                        <p className={`text-2xl font-bold ${getScoreColor(sub.aiScore)}`}>
                          {sub.aiScore}
                          <span className="text-sm text-muted-foreground font-normal">/100</span>
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">{formatDateTime(sub.createdAt)}</p>
                      {sub.language && (
                        <Badge variant="outline" className="text-xs mt-1">{sub.language}</Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No submissions yet.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {interview.feedback && (
          <TabsContent value="feedback" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" /> AI Evaluation Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                  {interview.feedback}
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
