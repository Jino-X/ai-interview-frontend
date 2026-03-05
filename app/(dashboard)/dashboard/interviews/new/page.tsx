'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { interviewAPI, questionAPI, aiAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Brain, Plus, X, Loader2, Wand2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function NewInterviewPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'mixed',
    candidateEmail: '',
    scheduledAt: '',
    tags: [] as string[],
  });
  const [tagInput, setTagInput] = useState('');
  const [questions, setQuestions] = useState<any[]>([]);
  const [aiGenForm, setAiGenForm] = useState({ jobRole: '', skills: '', difficulty: 'medium', type: 'coding', count: 3 });

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm({ ...form, tags: [...form.tags, tagInput.trim()] });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => setForm({ ...form, tags: form.tags.filter((t) => t !== tag) });

  const handleAIGenerate = async () => {
    if (!aiGenForm.jobRole || !aiGenForm.skills) {
      toast.error('Enter job role and skills for AI generation');
      return;
    }
    setAiLoading(true);
    try {
      const { data } = await aiAPI.generateQuestions({
        jobRole: aiGenForm.jobRole,
        skills: aiGenForm.skills.split(',').map((s) => s.trim()),
        difficulty: aiGenForm.difficulty,
        type: aiGenForm.type,
        count: aiGenForm.count,
      });
      setQuestions(data.questions.map((q: any) => ({ ...q, isNew: true })));
      toast.success(`Generated ${data.questions.length} questions`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'AI generation failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return toast.error('Title is required');
    setLoading(true);
    try {
      let questionIds: string[] = [];
      if (questions.length > 0) {
        const { data } = await questionAPI.createBulk(
          questions.map(({ isNew, ...q }) => q)
        );
        questionIds = data.questions.map((q: any) => q._id);
      }
      const { data } = await interviewAPI.create({ ...form, questions: questionIds });
      toast.success('Interview created!');
      router.push(`/dashboard/interviews/${data.interview._id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to create interview');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/interviews">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h2 className="text-2xl font-bold">Create Interview</h2>
          <p className="text-muted-foreground text-sm">Set up a new interview session</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Interview Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input id="title" placeholder="e.g. Senior React Developer Interview"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" placeholder="Interview overview..."
                value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="behavioral">Behavioral</SelectItem>
                    <SelectItem value="coding">Coding</SelectItem>
                    <SelectItem value="system-design">System Design</SelectItem>
                    <SelectItem value="mixed">Mixed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduledAt">Schedule At</Label>
                <Input id="scheduledAt" type="datetime-local"
                  value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="candidateEmail">Candidate Email</Label>
              <Input id="candidateEmail" type="email" placeholder="candidate@example.com"
                value={form.candidateEmail} onChange={(e) => setForm({ ...form, candidateEmail: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex gap-2">
                <Input placeholder="Add tag..." value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} />
                <Button type="button" variant="outline" onClick={addTag}><Plus className="h-4 w-4" /></Button>
              </div>
              {form.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" /> AI Question Generator
            </CardTitle>
            <CardDescription>Let GPT-4 generate questions based on the role and skills</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Job Role</Label>
                <Input placeholder="e.g. Senior React Developer"
                  value={aiGenForm.jobRole} onChange={(e) => setAiGenForm({ ...aiGenForm, jobRole: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Skills (comma-separated)</Label>
                <Input placeholder="React, TypeScript, Node.js"
                  value={aiGenForm.skills} onChange={(e) => setAiGenForm({ ...aiGenForm, skills: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Difficulty</Label>
                <Select value={aiGenForm.difficulty} onValueChange={(v) => setAiGenForm({ ...aiGenForm, difficulty: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Question Type</Label>
                <Select value={aiGenForm.type} onValueChange={(v) => setAiGenForm({ ...aiGenForm, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="coding">Coding</SelectItem>
                    <SelectItem value="open-ended">Open Ended</SelectItem>
                    <SelectItem value="mcq">MCQ</SelectItem>
                    <SelectItem value="system-design">System Design</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="button" variant="outline" onClick={handleAIGenerate} disabled={aiLoading} className="w-full">
              {aiLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating...</> : <><Wand2 className="mr-2 h-4 w-4" />Generate {aiGenForm.count} Questions with AI</>}
            </Button>
            {questions.length > 0 && (
              <div className="space-y-3 mt-2">
                <p className="text-sm font-medium text-muted-foreground">{questions.length} questions will be added:</p>
                {questions.map((q, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border">
                    <span className="text-xs font-bold text-primary mt-0.5 shrink-0">Q{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{q.text}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline" className="text-xs capitalize">{q.type}</Badge>
                        <Badge variant="outline" className="text-xs capitalize">{q.difficulty}</Badge>
                      </div>
                    </div>
                    <button type="button" onClick={() => setQuestions((prev) => prev.filter((_, idx) => idx !== i))}
                      className="text-muted-foreground hover:text-destructive">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-3 justify-end">
          <Link href="/dashboard/interviews">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={loading}>
            {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : 'Create Interview'}
          </Button>
        </div>
      </form>
    </div>
  );
}
