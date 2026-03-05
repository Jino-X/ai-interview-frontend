'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { interviewAPI, submissionAPI, aiAPI } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import CodeEditor from '@/components/interview/CodeEditor';
import VideoPanel from '@/components/interview/VideoPanel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Brain, Code2, Video, MessageSquare, FileText,
  Send, Loader2, CheckCircle, AlertCircle, Clock,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import toast from 'react-hot-toast';

export default function InterviewRoomPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const router = useRouter();
  const { user, token } = useAuthStore();
  const { resolvedTheme } = useTheme();

  const [interview, setInterview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [code, setCode] = useState('// Write your solution here\n');
  const [language, setLanguage] = useState('javascript');
  const [answer, setAnswer] = useState('');
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef<any>(null);

  // WebRTC state
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<any>(null);

  // Load interview
  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await interviewAPI.getByRoom(roomId);
        setInterview(data.interview);
        if (data.interview.questions?.length > 0) {
          setCurrentQuestion(data.interview.questions[0]);
        }
      } catch {
        toast.error('Interview not found');
        router.push('/dashboard/interviews');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [roomId]);

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // Socket + WebRTC
  useEffect(() => {
    if (!token || !roomId) return;
    const socket = getSocket();
    socketRef.current = socket;
    socket.emit('join-room', { roomId });

    socket.on('code-change', ({ code: remoteCode }: any) => setCode(remoteCode));
    socket.on('chat-message', (msg: any) => setChatMessages((prev) => [...prev, msg]));
    socket.on('webrtc-offer', handleOffer);
    socket.on('webrtc-answer', handleAnswer);
    socket.on('webrtc-ice-candidate', handleICE);

    initMedia();
    return () => {
      socket.emit('leave-room', { roomId });
      socket.off('code-change');
      socket.off('chat-message');
      socket.off('webrtc-offer');
      socket.off('webrtc-answer');
      socket.off('webrtc-ice-candidate');
      localStream?.getTracks().forEach((t) => t.stop());
      peerRef.current?.close();
    };
  }, [token, roomId]);

  const initMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      setupPeerConnection(stream);
    } catch {
      toast.error('Could not access camera/microphone');
    }
  };

  const setupPeerConnection = (stream: MediaStream) => {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    peerRef.current = pc;
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    pc.ontrack = (e) => setRemoteStream(e.streams[0]);
    pc.onicecandidate = (e) => {
      if (e.candidate) socketRef.current?.emit('webrtc-ice-candidate', { roomId, candidate: e.candidate });
    };
    pc.createOffer().then((offer) => {
      pc.setLocalDescription(offer);
      socketRef.current?.emit('webrtc-offer', { roomId, offer });
    });
  };

  const handleOffer = async ({ offer }: any) => {
    if (!peerRef.current) return;
    await peerRef.current.setRemoteDescription(offer);
    const answer = await peerRef.current.createAnswer();
    await peerRef.current.setLocalDescription(answer);
    socketRef.current?.emit('webrtc-answer', { roomId, answer });
  };

  const handleAnswer = async ({ answer }: any) => {
    await peerRef.current?.setRemoteDescription(answer);
  };

  const handleICE = async ({ candidate }: any) => {
    await peerRef.current?.addIceCandidate(candidate);
  };

  const handleCodeChange = useCallback((val: string) => {
    setCode(val);
    socketRef.current?.emit('code-change', { roomId, code: val });
  }, [roomId]);

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const msg = { sender: user?.name, text: chatInput, time: new Date().toISOString() };
    socketRef.current?.emit('chat-message', { roomId, message: msg });
    setChatMessages((prev) => [...prev, msg]);
    setChatInput('');
  };

  const handleToggleMute = () => {
    localStream?.getAudioTracks().forEach((t) => { t.enabled = isMuted; });
    setIsMuted(!isMuted);
  };

  const handleToggleVideo = () => {
    localStream?.getVideoTracks().forEach((t) => { t.enabled = isVideoOff; });
    setIsVideoOff(!isVideoOff);
  };

  const handleToggleScreen = async () => {
    if (isScreenSharing) {
      localStream?.getTracks().forEach((t) => t.stop());
      await initMedia();
      setIsScreenSharing(false);
    } else {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        setLocalStream(screenStream);
        setIsScreenSharing(true);
      } catch { /* user cancelled */ }
    }
  };

  const handleEndCall = () => {
    localStream?.getTracks().forEach((t) => t.stop());
    peerRef.current?.close();
    router.push('/dashboard/interviews');
  };

  const handleSubmit = async () => {
    if (!currentQuestion || !interview) return;
    setSubmitting(true);
    try {
      const payload = {
        interview: interview._id,
        question: currentQuestion._id,
        code: currentQuestion.type === 'coding' ? code : undefined,
        answer: currentQuestion.type !== 'coding' ? answer : undefined,
        language,
      };
      const { data } = await submissionAPI.create(payload);
      setSubmissions((prev) => [...prev, data.submission]);
      toast.success('Answer submitted!');
      setAnswer('');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAIEvaluate = async () => {
    if (!currentQuestion) return;
    setEvaluating(true);
    try {
      const payload =
        currentQuestion.type === 'coding'
          ? { code, language, question: currentQuestion.text, questionType: 'coding' }
          : { answer, question: currentQuestion.text, questionType: currentQuestion.type };
      const { data } = await aiAPI.evaluateAnswer(payload);
      toast.success(`AI Score: ${data.evaluation.score}/100`);
      toast.success(data.evaluation.feedback?.slice(0, 80) + '...');
    } catch {
      toast.error('AI evaluation failed');
    } finally {
      setEvaluating(false);
    }
  };

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top bar */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b px-4 bg-card">
        <div className="flex items-center gap-3">
          <Brain className="h-5 w-5 text-primary" />
          <span className="font-semibold truncate max-w-xs">{interview?.title}</span>
          <Badge variant="secondary" className="capitalize text-xs">{interview?.type}</Badge>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span className="font-mono">{formatTime(timer)}</span>
          </div>
          <Button size="sm" variant="destructive" onClick={handleEndCall}>End Session</Button>
        </div>
      </header>

      {/* Main layout: 3-column */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* Left: Questions + Submissions */}
        <aside className="hidden lg:flex w-72 shrink-0 flex-col border-r bg-card overflow-y-auto">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-sm mb-3">Questions</h3>
            <div className="space-y-2">
              {interview?.questions?.map((q: any, i: number) => (
                <button
                  key={q._id}
                  onClick={() => setCurrentQuestion(q)}
                  className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                    currentQuestion?._id === q._id
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">Q{i + 1}</span>
                    <div className="flex gap-1">
                      <Badge variant="outline" className="text-xs capitalize">{q.type}</Badge>
                      <Badge variant="outline" className="text-xs capitalize">{q.difficulty}</Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{q.text}</p>
                </button>
              ))}
            </div>
          </div>
          {submissions.length > 0 && (
            <div className="p-4">
              <h3 className="font-semibold text-sm mb-3">Submissions</h3>
              <div className="space-y-2">
                {submissions.map((s: any) => (
                  <div key={s._id} className="p-2 rounded border text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Submitted</span>
                      {s.aiScore != null && (
                        <span className="font-bold text-primary">{s.aiScore}/100</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Center: Code/Answer editor */}
        <main className="flex flex-1 flex-col min-w-0 overflow-hidden">
          {currentQuestion && (
            <div className="shrink-0 p-4 border-b bg-muted/20">
              <div className="flex items-start gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                  Q
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium leading-relaxed">{currentQuestion.text}</p>
                  {currentQuestion.description && (
                    <p className="text-xs text-muted-foreground mt-1">{currentQuestion.description}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 min-h-0">
            {currentQuestion?.type === 'coding' ? (
              <CodeEditor
                value={code}
                onChange={handleCodeChange}
                language={language}
                onLanguageChange={setLanguage}
                theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
              />
            ) : (
              <div className="flex flex-col h-full p-4 gap-3">
                <Textarea
                  placeholder="Type your answer here..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="flex-1 resize-none font-mono text-sm"
                />
              </div>
            )}
          </div>

          <div className="shrink-0 flex items-center gap-2 p-3 border-t bg-card">
            <Button size="sm" onClick={handleSubmit} disabled={submitting}>
              {submitting ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <CheckCircle className="mr-1 h-3 w-3" />}
              Submit
            </Button>
            <Button size="sm" variant="outline" onClick={handleAIEvaluate} disabled={evaluating}>
              {evaluating ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Brain className="mr-1 h-3 w-3" />}
              AI Evaluate
            </Button>
          </div>
        </main>

        {/* Right: Video + Chat */}
        <aside className="hidden xl:flex w-72 shrink-0 flex-col border-l">
          <Tabs defaultValue="video" className="flex flex-col h-full">
            <TabsList className="shrink-0 mx-2 mt-2">
              <TabsTrigger value="video" className="flex-1"><Video className="h-3.5 w-3.5 mr-1" />Video</TabsTrigger>
              <TabsTrigger value="chat" className="flex-1"><MessageSquare className="h-3.5 w-3.5 mr-1" />Chat</TabsTrigger>
            </TabsList>
            <TabsContent value="video" className="flex-1 m-0 overflow-hidden">
              <VideoPanel
                localStream={localStream}
                remoteStream={remoteStream}
                isMuted={isMuted}
                isVideoOff={isVideoOff}
                isScreenSharing={isScreenSharing}
                onToggleMute={handleToggleMute}
                onToggleVideo={handleToggleVideo}
                onToggleScreen={handleToggleScreen}
                onEndCall={handleEndCall}
                participantName={interview?.interviewer?.name || interview?.candidate?.name}
              />
            </TabsContent>
            <TabsContent value="chat" className="flex flex-col flex-1 m-0 min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {chatMessages.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center pt-4">No messages yet</p>
                ) : (
                  chatMessages.map((msg, i) => (
                    <div key={i} className={`flex flex-col ${msg.sender === user?.name ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[85%] px-3 py-2 rounded-lg text-xs ${
                        msg.sender === user?.name ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      }`}>
                        {msg.sender !== user?.name && <p className="font-semibold mb-0.5">{msg.sender}</p>}
                        <p>{msg.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="shrink-0 flex gap-2 p-3 border-t">
                <input
                  className="flex-1 px-2 py-1.5 text-xs rounded-md border bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                  placeholder="Send message..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSendChat(); }}
                />
                <Button size="icon" className="h-7 w-7 shrink-0" onClick={handleSendChat}>
                  <Send className="h-3 w-3" />
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </aside>
      </div>
    </div>
  );
}
