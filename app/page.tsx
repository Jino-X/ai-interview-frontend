'use client';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Brain, Code2, Video, FileText, BarChart3, Shield, Zap,
  ArrowRight, CheckCircle, Star, Users, Award, TrendingUp,
} from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI-Powered Evaluation', desc: 'GPT-4 evaluates coding, behavioral, and technical answers in real-time with detailed feedback.' },
  { icon: Code2, title: 'Real-Time Code Editor', desc: 'Monaco Editor with 30+ languages, syntax highlighting, and live collaborative editing.' },
  { icon: Video, title: 'Video Interview Recording', desc: 'WebRTC-based video recording with automatic cloud storage and playback.' },
  { icon: FileText, title: 'Resume AI Parsing', desc: 'Upload PDF resumes and extract skills, experience, education automatically using NLP.' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Comprehensive admin analytics with candidate performance trends and insights.' },
  { icon: Shield, title: 'Secure & Scalable', desc: 'JWT + OAuth2 authentication, rate limiting, and enterprise-grade security.' },
];

const stats = [
  { label: 'Interviews Conducted', value: '10,000+' },
  { label: 'Companies Using', value: '500+' },
  { label: 'Accuracy Rate', value: '94%' },
  { label: 'Time Saved', value: '60%' },
];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Brain className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold">InterviewAI</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</Link>
            <Link href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">How it works</Link>
            <Link href="#stats" className="text-muted-foreground hover:text-foreground transition-colors">Stats</Link>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button>Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </Link>
            ) : (
              <>
                <Link href="/login"><Button variant="ghost">Sign In</Button></Link>
                <Link href="/register"><Button>Get Started</Button></Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="container mx-auto px-4 py-24 text-center">
        <Badge variant="secondary" className="mb-6 px-4 py-1.5">
          <Zap className="mr-1 h-3 w-3" /> Powered by GPT-4o
        </Badge>
        <h1 className="mx-auto max-w-4xl text-5xl font-bold tracking-tight md:text-7xl">
          The Future of{' '}
          <span className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Technical Interviews
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          AI-powered platform for conducting, evaluating, and analyzing technical interviews. Real-time coding editor, video recording, resume parsing, and instant AI feedback.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/register">
            <Button size="lg" className="px-8 py-6 text-base">
              Start for Free <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="px-8 py-6 text-base">
              Watch Demo
            </Button>
          </Link>
        </div>
        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <CheckCircle className="h-4 w-4 text-green-500" />
          No credit card required
          <span className="mx-2">·</span>
          <CheckCircle className="h-4 w-4 text-green-500" />
          Free plan available
          <span className="mx-2">·</span>
          <CheckCircle className="h-4 w-4 text-green-500" />
          Setup in 2 minutes
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="border-y border-border bg-muted/30 py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl font-bold text-primary">{stat.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4">Features</Badge>
          <h2 className="text-4xl font-bold">Everything you need to hire the best</h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            A complete interview platform with AI at its core, built for modern engineering teams.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="group rounded-xl border border-border bg-card p-6 hover:border-primary/50 hover:shadow-lg transition-all duration-200">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-muted/30 py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Process</Badge>
            <h2 className="text-4xl font-bold">How it works</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { step: '01', icon: Users, title: 'Create Interview', desc: 'Set up an interview with custom questions, coding challenges, or let AI generate them.' },
              { step: '02', icon: Code2, title: 'Conduct Interview', desc: 'Live coding with Monaco Editor, video call via WebRTC, real-time collaboration.' },
              { step: '03', icon: Award, title: 'AI Evaluation', desc: 'GPT-4 evaluates every answer and provides a comprehensive hiring recommendation.' },
            ].map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                  {item.step}
                </div>
                <item.icon className="mx-auto mb-3 h-8 w-8 text-primary" />
                <h3 className="mb-2 text-xl font-semibold">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-24 text-center">
        <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5 p-12">
          <TrendingUp className="mx-auto mb-4 h-12 w-12 text-primary" />
          <h2 className="text-4xl font-bold">Ready to transform your hiring?</h2>
          <p className="mt-4 text-muted-foreground">Join thousands of engineering teams using InterviewAI to find top talent faster.</p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="px-8">Get Started Free</Button>
            </Link>
            <Link href="/register?role=candidate">
              <Button size="lg" variant="outline" className="px-8">Join as Candidate</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Brain className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">InterviewAI</span>
          </div>
          <p>© {new Date().getFullYear()} InterviewAI. Built with Next.js, Node.js, MongoDB & OpenAI.</p>
        </div>
      </footer>
    </div>
  );
}
