'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { interviewAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Video, Plus, Search, Calendar, Clock, ExternalLink, Loader2, Trash2 } from 'lucide-react';
import { formatDateTime, getScoreColor } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function InterviewsPage() {
  const { user } = useAuthStore();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchInterviews();
  }, [statusFilter]);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      const { data } = await interviewAPI.getAll(params);
      setInterviews(data.interviews);
    } catch (err) {
      toast.error('Failed to load interviews');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this interview?')) return;
    try {
      await interviewAPI.delete(id);
      setInterviews((prev) => prev.filter((i) => i._id !== id));
      toast.success('Interview deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const filtered = interviews.filter((i) =>
    i.title.toLowerCase().includes(search.toLowerCase())
  );

  const statusBadge = (status: string) => {
    const map: Record<string, any> = {
      scheduled: 'secondary',
      'in-progress': 'warning',
      completed: 'success',
      cancelled: 'destructive',
    };
    return map[status] || 'secondary';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Interviews</h2>
          <p className="text-muted-foreground text-sm">Manage and track all interview sessions</p>
        </div>
        {(user?.role === 'interviewer' || user?.role === 'admin') && (
          <Link href="/dashboard/interviews/new">
            <Button><Plus className="mr-2 h-4 w-4" />New Interview</Button>
          </Link>
        )}
      </div>

      <div className="flex gap-3 flex-col sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search interviews..." className="pl-9" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Video className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No interviews found</h3>
            <p className="text-muted-foreground mb-4">
              {user?.role === 'candidate'
                ? 'You have no scheduled interviews yet.'
                : 'Create your first interview to get started.'}
            </p>
            {(user?.role === 'interviewer' || user?.role === 'admin') && (
              <Link href="/dashboard/interviews/new">
                <Button><Plus className="mr-2 h-4 w-4" />Create Interview</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filtered.map((interview) => (
            <Card key={interview._id} className="hover:border-primary/40 transition-colors">
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="p-3 rounded-lg bg-primary/10 shrink-0 w-fit">
                    <Video className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 flex-wrap">
                      <h3 className="font-semibold text-base">{interview.title}</h3>
                      <Badge variant={statusBadge(interview.status)} className="capitalize text-xs">
                        {interview.status}
                      </Badge>
                      <Badge variant="outline" className="capitalize text-xs">{interview.type}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-sm text-muted-foreground">
                      {interview.interviewer?.name && (
                        <span>Interviewer: {interview.interviewer.name}</span>
                      )}
                      {interview.candidate?.name && (
                        <span>Candidate: {interview.candidate.name}</span>
                      )}
                      {interview.scheduledAt && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />{formatDateTime(interview.scheduledAt)}
                        </span>
                      )}
                      {interview.duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />{interview.duration}m
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {interview.overallScore > 0 && (
                      <span className={`font-bold text-lg ${getScoreColor(interview.overallScore)}`}>
                        {interview.overallScore}%
                      </span>
                    )}
                    <Link href={`/dashboard/interviews/${interview._id}`}>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-4 w-4 mr-1" /> View
                      </Button>
                    </Link>
                    {interview.status !== 'completed' && (user?.role === 'interviewer' || user?.role === 'admin') && (
                      <Link href={`/interview/${interview.roomId}`}>
                        <Button size="sm">Join Room</Button>
                      </Link>
                    )}
                    {(user?.role === 'interviewer' || user?.role === 'admin') && (
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(interview._id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
