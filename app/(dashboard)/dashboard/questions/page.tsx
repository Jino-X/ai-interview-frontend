'use client';
import { useEffect, useState } from 'react';
import { questionAPI, aiAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Code2, Search, Plus, Trash2, Loader2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QuestionsPage() {
  const { user } = useAuthStore();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [diffFilter, setDiffFilter] = useState('all');

  useEffect(() => {
    fetchQuestions();
  }, [typeFilter, diffFilter]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (typeFilter !== 'all') params.type = typeFilter;
      if (diffFilter !== 'all') params.difficulty = diffFilter;
      const { data } = await questionAPI.getAll(params);
      setQuestions(data.questions);
    } catch {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this question?')) return;
    try {
      await questionAPI.delete(id);
      setQuestions((prev) => prev.filter((q) => q._id !== id));
      toast.success('Question deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const filtered = questions.filter((q) =>
    q.text.toLowerCase().includes(search.toLowerCase())
  );

  const diffColor = (d: string) => {
    if (d === 'easy') return 'text-green-600';
    if (d === 'medium') return 'text-yellow-600';
    return 'text-red-600';
  };

  const typeColor = (t: string) => {
    const map: Record<string, string> = {
      coding: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'open-ended': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      mcq: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'system-design': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      behavioral: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
    };
    return map[t] || 'bg-muted text-muted-foreground';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Question Bank</h2>
          <p className="text-muted-foreground text-sm">{questions.length} questions available</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search questions..." className="pl-9" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="coding">Coding</SelectItem>
            <SelectItem value="open-ended">Open Ended</SelectItem>
            <SelectItem value="mcq">MCQ</SelectItem>
            <SelectItem value="system-design">System Design</SelectItem>
            <SelectItem value="behavioral">Behavioral</SelectItem>
          </SelectContent>
        </Select>
        <Select value={diffFilter} onValueChange={setDiffFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="All difficulties" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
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
            <Code2 className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No questions found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or create an interview with AI generation.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((q, idx) => (
            <Card key={q._id} className="hover:border-primary/40 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-relaxed">{q.text}</p>
                    {q.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{q.description}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${typeColor(q.type)}`}>
                        {q.type}
                      </span>
                      <span className={`text-xs font-semibold capitalize ${diffColor(q.difficulty)}`}>
                        {q.difficulty}
                      </span>
                      {q.topic && (
                        <span className="text-xs text-muted-foreground">#{q.topic}</span>
                      )}
                      {q.timeLimit > 0 && (
                        <span className="text-xs text-muted-foreground">{q.timeLimit}m limit</span>
                      )}
                    </div>
                  </div>
                  {(user?.role === 'interviewer' || user?.role === 'admin') && (
                    <Button
                      variant="ghost" size="icon"
                      className="text-destructive hover:text-destructive h-8 w-8 shrink-0"
                      onClick={() => handleDelete(q._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
