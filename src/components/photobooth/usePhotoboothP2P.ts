import { useState, useEffect, useRef, useCallback } from 'react';
import { PhotoboothRole } from '../../types/photobooth';
import { getSupabaseClient } from '../../lib/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface P2PMessage {
  type:
    | 'PING'
    | 'PONG'
    | 'ROLE_ANNOUNCE'
    | 'REQUEST_CALL'
    | 'START_COUNTDOWN'
    | 'PHOTO_SNAPPED'
    | 'SET_FRAME'
    | 'SET_FILTER'
    | 'LIVE_FRAME'
    | 'WEBRTC_OFFER'
    | 'WEBRTC_ANSWER'
    | 'WEBRTC_ICE'
    | 'RESET_SESSION';
  senderRole: PhotoboothRole;
  senderName: string;
  payload?: any;
}

interface UsePhotoboothP2PProps {
  roomId: string;
  myRole: PhotoboothRole;
  myName: string;
  localStream: MediaStream | null;
  onRemotePhotoReceived?: (photoData: { poseIndex: number; role: PhotoboothRole; image: string }) => void;
  onRemoteCountdownTriggered?: () => void;
  onRemoteFrameChanged?: (frameId: string) => void;
  onRemoteFilterChanged?: (filterId: string) => void;
}

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  { urls: 'stun:stun4.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
  { urls: 'stun:global.stun.twilio.com:3478' },
  {
    urls: [
      'turn:openrelay.metered.ca:80',
      'turn:openrelay.metered.ca:443',
      'turn:openrelay.metered.ca:443?transport=tcp',
      'turn:global.relay.metered.ca:80',
      'turn:global.relay.metered.ca:443',
      'turn:global.relay.metered.ca:443?transport=tcp',
    ],
    username: 'openrelayproject',
    credential: 'openrelayproject',
  },
];

export const usePhotoboothP2P = ({
  roomId,
  myRole,
  myName,
  localStream,
  onRemotePhotoReceived,
  onRemoteCountdownTriggered,
  onRemoteFrameChanged,
  onRemoteFilterChanged,
}: UsePhotoboothP2PProps) => {
  const [isPartnerConnected, setIsPartnerConnected] = useState(false);
  const [partnerName, setPartnerName] = useState<string>('');
  const [partnerRole, setPartnerRole] = useState<PhotoboothRole | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [remoteLiveFrame, setRemoteLiveFrame] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'waiting' | 'connecting' | 'connected' | 'error'>('waiting');
  const [claimedRoles, setClaimedRoles] = useState<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const channelRef = useRef<RealtimeChannel | null>(null);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const iceCandidatesQueue = useRef<RTCIceCandidateInit[]>([]);
  const localStreamRef = useRef<MediaStream | null>(localStream);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const isInitiatingOfferRef = useRef<boolean>(false);
  const lastOfferTimeRef = useRef<number>(0);

  // Keep stream references updated & hot-attach to peer connection
  useEffect(() => {
    localStreamRef.current = localStream;

    if (pcRef.current && localStream) {
      try {
        const senders = pcRef.current.getSenders();
        const videoTrack = localStream.getVideoTracks()[0];
        const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
        if (videoSender && videoTrack) {
          videoSender.replaceTrack(videoTrack).catch(() => {});
        } else if (videoTrack) {
          pcRef.current.addTrack(videoTrack, localStream);
        }
      } catch (err) {
        console.warn('Track update error:', err);
      }
    }
  }, [localStream]);

  useEffect(() => {
    remoteStreamRef.current = remoteStream;
  }, [remoteStream]);

  // Send message through Supabase Realtime & BroadcastChannel
  const sendMessage = useCallback((msg: P2PMessage) => {
    // 1. BroadcastChannel (same-browser tab sync)
    if (broadcastChannelRef.current) {
      try {
        broadcastChannelRef.current.postMessage(msg);
      } catch (e) {}
    }

    // 2. Supabase Realtime Channel (cross-device internet)
    if (channelRef.current) {
      try {
        channelRef.current.send({
          type: 'broadcast',
          event: 'p2p',
          payload: msg,
        });
      } catch (e) {}
    }
  }, []);

  // Send high-rate frame directly via Supabase Realtime & BroadcastChannel
  const sendLiveFrame = useCallback((frame: string) => {
    if (broadcastChannelRef.current) {
      try {
        broadcastChannelRef.current.postMessage({
          type: 'LIVE_FRAME',
          senderRole: myRole,
          senderName: myName,
          payload: { frame },
        });
      } catch (e) {}
    }

    if (channelRef.current) {
      try {
        channelRef.current.send({
          type: 'broadcast',
          event: 'frame',
          payload: {
            role: myRole,
            name: myName,
            frame,
          },
        });
      } catch (e) {}
    }
  }, [myRole, myName]);

  // Forward ref for initiating WebRTC call
  const startWebRTCOfferRef = useRef<() => Promise<void>>(async () => {});

  // Handle incoming P2P message
  const handleIncomingMessage = useCallback(
    async (msg: P2PMessage) => {
      if (!msg) return;

      if (msg.senderRole === 'left') {
        setClaimedRoles((prev) => ({ ...prev, left: true }));
      } else if (msg.senderRole === 'right') {
        setClaimedRoles((prev) => ({ ...prev, right: true }));
      }

      if (msg.senderRole === myRole) return; // Ignore own messages

      switch (msg.type) {
        case 'ROLE_ANNOUNCE':
        case 'PING':
          setIsPartnerConnected(true);
          setConnectionStatus('connected');
          if (msg.senderName) setPartnerName(msg.senderName);
          if (msg.senderRole) setPartnerRole(msg.senderRole);

          if (msg.type === 'PING') {
            sendMessage({
              type: 'PONG',
              senderRole: myRole,
              senderName: myName,
            });
          }

          // If Left (Caller) and we haven't established remoteStream, initiate WebRTC offer
          if (myRole === 'left' && localStreamRef.current && !remoteStreamRef.current) {
            startWebRTCOfferRef.current();
          }
          break;

        case 'PONG':
          setIsPartnerConnected(true);
          setConnectionStatus('connected');
          if (msg.senderName) setPartnerName(msg.senderName);
          if (msg.senderRole) setPartnerRole(msg.senderRole);

          if (myRole === 'left' && localStreamRef.current && !remoteStreamRef.current) {
            startWebRTCOfferRef.current();
          }
          break;

        case 'REQUEST_CALL':
          if (myRole === 'left') {
            startWebRTCOfferRef.current();
          }
          break;

        case 'LIVE_FRAME':
          if (msg.payload?.frame) {
            setRemoteLiveFrame(msg.payload.frame);
            setIsPartnerConnected(true);
            setConnectionStatus('connected');
            if (msg.senderName) setPartnerName(msg.senderName);
            if (msg.senderRole) setPartnerRole(msg.senderRole);
          }
          break;

        case 'START_COUNTDOWN':
          if (onRemoteCountdownTriggered) {
            onRemoteCountdownTriggered();
          }
          break;

        case 'PHOTO_SNAPPED':
          if (onRemotePhotoReceived && msg.payload) {
            onRemotePhotoReceived(msg.payload);
          }
          break;

        case 'SET_FRAME':
          if (onRemoteFrameChanged && msg.payload?.frameId) {
            onRemoteFrameChanged(msg.payload.frameId);
          }
          break;

        case 'SET_FILTER':
          if (onRemoteFilterChanged && msg.payload?.filterId) {
            onRemoteFilterChanged(msg.payload.filterId);
          }
          break;

        // Native WebRTC Signaling over Supabase
        case 'WEBRTC_OFFER':
          if (myRole === 'right' && msg.payload?.sdp) {
            try {
              if (pcRef.current) {
                pcRef.current.close();
              }

              const pc = new RTCPeerConnection({
                iceServers: ICE_SERVERS,
                iceCandidatePoolSize: 10,
              });
              pcRef.current = pc;

              if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach((track) => {
                  pc.addTrack(track, localStreamRef.current!);
                });
              }

              pc.ontrack = (event) => {
                if (event.streams && event.streams[0]) {
                  setRemoteStream(event.streams[0]);
                } else if (event.track) {
                  setRemoteStream(new MediaStream([event.track]));
                }
              };

              pc.onicecandidate = (event) => {
                if (event.candidate && channelRef.current) {
                  const cand = event.candidate.toJSON ? event.candidate.toJSON() : {
                    candidate: event.candidate.candidate,
                    sdpMid: event.candidate.sdpMid,
                    sdpMLineIndex: event.candidate.sdpMLineIndex,
                  };
                  channelRef.current.send({
                    type: 'broadcast',
                    event: 'p2p',
                    payload: {
                      type: 'WEBRTC_ICE',
                      senderRole: myRole,
                      senderName: myName,
                      payload: cand,
                    },
                  });
                }
              };

              await pc.setRemoteDescription(new RTCSessionDescription({
                type: msg.payload.type || 'offer',
                sdp: msg.payload.sdp,
              }));

              // Process queued ICE candidates
              while (iceCandidatesQueue.current.length > 0) {
                const candidate = iceCandidatesQueue.current.shift();
                if (candidate) {
                  await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
                }
              }

              const answer = await pc.createAnswer({
                offerToReceiveVideo: true,
                offerToReceiveAudio: false,
              });
              await pc.setLocalDescription(answer);

              if (channelRef.current) {
                channelRef.current.send({
                  type: 'broadcast',
                  event: 'p2p',
                  payload: {
                    type: 'WEBRTC_ANSWER',
                    senderRole: myRole,
                    senderName: myName,
                    payload: {
                      type: answer.type,
                      sdp: answer.sdp,
                    },
                  },
                });
              }
            } catch (err) {
              console.warn('Error handling WEBRTC_OFFER on receiver:', err);
            }
          }
          break;

        case 'WEBRTC_ANSWER':
          if (myRole === 'left' && msg.payload?.sdp && pcRef.current) {
            try {
              await pcRef.current.setRemoteDescription(new RTCSessionDescription({
                type: msg.payload.type || 'answer',
                sdp: msg.payload.sdp,
              }));

              // Process queued ICE candidates
              while (iceCandidatesQueue.current.length > 0) {
                const candidate = iceCandidatesQueue.current.shift();
                if (candidate) {
                  await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
                }
              }
            } catch (err) {
              console.warn('Error setting remote description for WEBRTC_ANSWER:', err);
            }
          }
          break;

        case 'WEBRTC_ICE':
          if (msg.payload) {
            try {
              if (pcRef.current && pcRef.current.remoteDescription && pcRef.current.remoteDescription.type) {
                await pcRef.current.addIceCandidate(new RTCIceCandidate(msg.payload)).catch(() => {});
              } else {
                iceCandidatesQueue.current.push(msg.payload);
              }
            } catch (err) {}
          }
          break;

        default:
          break;
      }
    },
    [myRole, myName, sendMessage, onRemotePhotoReceived, onRemoteCountdownTriggered, onRemoteFrameChanged, onRemoteFilterChanged]
  );

  // Setup BroadcastChannel for same-device / tab tests
  useEffect(() => {
    const channelName = `ldr_photobooth_${roomId}`;
    const bc = new BroadcastChannel(channelName);
    broadcastChannelRef.current = bc;

    bc.onmessage = (event) => {
      handleIncomingMessage(event.data);
    };

    bc.postMessage({
      type: 'ROLE_ANNOUNCE',
      senderRole: myRole,
      senderName: myName,
    });

    return () => {
      bc.close();
    };
  }, [roomId, myRole, myName, handleIncomingMessage]);

  // Main Supabase Realtime Channel & Native WebRTC Lifecycle
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (myRole === 'both') {
      setIsPartnerConnected(false);
      setConnectionStatus('waiting');
      return;
    }

    let isMounted = true;
    let heartbeatTimer: any = null;

    const cleanRoomId = roomId.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '') || 'puputarya';
    const supabase = getSupabaseClient();
    const channelName = `ldr_room_${cleanRoomId}`;

    setConnectionStatus('connecting');

    // Create RTCPeerConnection Offer (used by Left / Arya)
    const startWebRTCOffer = async () => {
      if (!isMounted || myRole !== 'left') return;
      if (!localStreamRef.current) return;

      const now = Date.now();
      if (isInitiatingOfferRef.current && now - lastOfferTimeRef.current < 4000) {
        return;
      }

      lastOfferTimeRef.current = now;
      isInitiatingOfferRef.current = true;

      try {
        if (pcRef.current) {
          pcRef.current.close();
        }

        const pc = new RTCPeerConnection({
          iceServers: ICE_SERVERS,
          iceCandidatePoolSize: 10,
        });
        pcRef.current = pc;

        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!);
        });

        pc.ontrack = (event) => {
          if (!isMounted) return;
          if (event.streams && event.streams[0]) {
            setRemoteStream(event.streams[0]);
          } else if (event.track) {
            setRemoteStream(new MediaStream([event.track]));
          }
        };

        pc.onicecandidate = (event) => {
          if (event.candidate && channelRef.current) {
            const cand = event.candidate.toJSON ? event.candidate.toJSON() : {
              candidate: event.candidate.candidate,
              sdpMid: event.candidate.sdpMid,
              sdpMLineIndex: event.candidate.sdpMLineIndex,
            };
            channelRef.current.send({
              type: 'broadcast',
              event: 'p2p',
              payload: {
                type: 'WEBRTC_ICE',
                senderRole: myRole,
                senderName: myName,
                payload: cand,
              },
            });
          }
        };

        const offer = await pc.createOffer({
          offerToReceiveVideo: true,
          offerToReceiveAudio: false,
        });
        await pc.setLocalDescription(offer);

        if (channelRef.current) {
          channelRef.current.send({
            type: 'broadcast',
            event: 'p2p',
            payload: {
              type: 'WEBRTC_OFFER',
              senderRole: myRole,
              senderName: myName,
              payload: {
                type: offer.type,
                sdp: offer.sdp,
              },
            },
          });
        }
      } catch (err) {
        console.warn('Error starting WebRTC offer:', err);
      } finally {
        isInitiatingOfferRef.current = false;
      }
    };

    startWebRTCOfferRef.current = startWebRTCOffer;

    // Initialize Supabase Realtime Channel
    const channel = supabase.channel(channelName, {
      config: {
        broadcast: { ack: false, self: false },
        presence: { key: myRole },
      },
    });

    channelRef.current = channel;

    // 1. Listen for P2P Broadcasts (Chat, Commands, Snaps, WebRTC SDP/ICE)
    channel.on('broadcast', { event: 'p2p' }, ({ payload }) => {
      if (!isMounted) return;
      handleIncomingMessage(payload);
    });

    // 2. Listen for Realtime Live Frame Stream
    channel.on('broadcast', { event: 'frame' }, ({ payload }) => {
      if (!isMounted || !payload) return;
      if (payload.role !== myRole && payload.frame) {
        setRemoteLiveFrame(payload.frame);
        setIsPartnerConnected(true);
        setConnectionStatus('connected');
        if (payload.name) setPartnerName(payload.name);
        setPartnerRole(payload.role);
      }
    });

    // 3. Listen for Presence Sync (Instantly detects when partner enters the room!)
    channel.on('presence', { event: 'sync' }, () => {
      if (!isMounted) return;
      const state = channel.presenceState();
      const partnerTargetRole = myRole === 'left' ? 'right' : 'left';
      const partnerList = state[partnerTargetRole] as any[];

      if (partnerList && partnerList.length > 0) {
        setIsPartnerConnected(true);
        setConnectionStatus('connected');
        const pInfo = partnerList[0];
        if (pInfo?.name) setPartnerName(pInfo.name);
        setPartnerRole(partnerTargetRole);

        // If I am Left, trigger call offer
        if (myRole === 'left' && localStreamRef.current && !remoteStreamRef.current) {
          startWebRTCOffer();
        }
      }
    });

    channel.on('presence', { event: 'join' }, ({ key, newPresences }) => {
      if (!isMounted) return;
      if (key !== myRole) {
        setIsPartnerConnected(true);
        setConnectionStatus('connected');
        const pInfo = newPresences?.[0] as any;
        if (pInfo?.name) setPartnerName(pInfo.name);
        setPartnerRole(key as PhotoboothRole);

        if (myRole === 'left' && localStreamRef.current && !remoteStreamRef.current) {
          startWebRTCOffer();
        }
      }
    });

    // Subscribe to channel
    channel.subscribe(async (status) => {
      if (!isMounted) return;

      if (status === 'SUBSCRIBED') {
        setConnectionStatus('waiting');

        // Track presence
        await channel.track({
          role: myRole,
          name: myName,
          joinedAt: Date.now(),
        });

        // Announce role to partner
        channel.send({
          type: 'broadcast',
          event: 'p2p',
          payload: {
            type: 'ROLE_ANNOUNCE',
            senderRole: myRole,
            senderName: myName,
          },
        });

        if (myRole === 'left' && localStreamRef.current) {
          startWebRTCOffer();
        }
      } else if (status === 'CHANNEL_ERROR') {
        setConnectionStatus('error');
      }
    });

    // Heartbeat PING interval (every 3 seconds)
    heartbeatTimer = setInterval(() => {
      if (!isMounted || !channelRef.current) return;

      try {
        channelRef.current.send({
          type: 'broadcast',
          event: 'p2p',
          payload: {
            type: 'PING',
            senderRole: myRole,
            senderName: myName,
          },
        });

        // If Left and no remote stream after 6s, retry WebRTC call
        if (myRole === 'left' && localStreamRef.current && !remoteStreamRef.current) {
          const now = Date.now();
          if (now - lastOfferTimeRef.current > 5000) {
            startWebRTCOffer();
          }
        }
      } catch (e) {}
    }, 3000);

    return () => {
      isMounted = false;
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      if (pcRef.current) {
        try {
          pcRef.current.close();
        } catch (e) {}
      }
      if (channel) {
        try {
          supabase.removeChannel(channel);
        } catch (e) {}
      }
    };
  }, [roomId, myRole, myName, handleIncomingMessage]);

  const reconnect = () => {
    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'p2p',
        payload: {
          type: 'REQUEST_CALL',
          senderRole: myRole,
          senderName: myName,
        },
      });
    }
    if (myRole === 'left' && startWebRTCOfferRef.current) {
      startWebRTCOfferRef.current();
    }
  };

  return {
    isPartnerConnected,
    partnerName,
    partnerRole,
    remoteStream,
    remoteLiveFrame,
    connectionStatus,
    claimedRoles,
    sendMessage,
    sendLiveFrame,
    reconnect,
  };
};
