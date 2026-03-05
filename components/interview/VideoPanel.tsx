'use client';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Video, VideoOff, Mic, MicOff, Monitor, MonitorOff, PhoneOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoPanelProps {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onToggleScreen: () => void;
  onEndCall: () => void;
  participantName?: string;
}

export default function VideoPanel({
  localStream, remoteStream, isMuted, isVideoOff, isScreenSharing,
  onToggleMute, onToggleVideo, onToggleScreen, onEndCall, participantName,
}: VideoPanelProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  return (
    <div className="flex flex-col h-full bg-zinc-900">
      {/* Remote video (main) */}
      <div className="relative flex-1 min-h-0 bg-zinc-800">
        {remoteStream ? (
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-zinc-700 flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-bold text-white">
                  {participantName?.[0]?.toUpperCase() || '?'}
                </span>
              </div>
              <p className="text-zinc-400 text-sm">{participantName || 'Waiting for participant...'}</p>
            </div>
          </div>
        )}

        {/* Local video (PiP) */}
        <div className="absolute bottom-3 right-3 w-28 h-20 rounded-lg overflow-hidden border-2 border-zinc-600 bg-zinc-700 shadow-lg">
          {localStream && !isVideoOff ? (
            <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          ) : (
            <div className="flex items-center justify-center h-full">
              <VideoOff className="h-5 w-5 text-zinc-400" />
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 p-4 border-t border-zinc-700">
        <ControlBtn
          onClick={onToggleMute}
          active={!isMuted}
          activeIcon={<Mic className="h-4 w-4" />}
          inactiveIcon={<MicOff className="h-4 w-4" />}
          label={isMuted ? 'Unmute' : 'Mute'}
        />
        <ControlBtn
          onClick={onToggleVideo}
          active={!isVideoOff}
          activeIcon={<Video className="h-4 w-4" />}
          inactiveIcon={<VideoOff className="h-4 w-4" />}
          label={isVideoOff ? 'Start Video' : 'Stop Video'}
        />
        <ControlBtn
          onClick={onToggleScreen}
          active={isScreenSharing}
          activeIcon={<Monitor className="h-4 w-4" />}
          inactiveIcon={<MonitorOff className="h-4 w-4" />}
          label={isScreenSharing ? 'Stop Share' : 'Share Screen'}
        />
        <button
          onClick={onEndCall}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
        >
          <PhoneOff className="h-4 w-4" /> End
        </button>
      </div>
    </div>
  );
}

function ControlBtn({ onClick, active, activeIcon, inactiveIcon, label }: {
  onClick: () => void; active: boolean;
  activeIcon: React.ReactNode; inactiveIcon: React.ReactNode; label: string;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={cn(
        'flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
        active
          ? 'bg-zinc-700 hover:bg-zinc-600 text-white'
          : 'bg-red-900/50 hover:bg-red-900 text-red-300'
      )}
    >
      {active ? activeIcon : inactiveIcon}
      <span className="hidden sm:block">{label}</span>
    </button>
  );
}
