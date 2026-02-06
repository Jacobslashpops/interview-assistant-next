'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import type { SpeechRecognitionError, SpeechRecognition, SpeechRecognitionEvent, SpeechRecognitionErrorEvent } from '@/types/speech';

interface UseSpeechRecognitionOptions {
  onResult?: (text: string, isFinal: boolean) => void;
  onError?: (error: SpeechRecognitionError) => void;
  language?: string;
  continuous?: boolean;
}

interface UseSpeechRecognitionReturn {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  confidence: number;
  startListening: () => void;
  stopListening: () => void;
  error: SpeechRecognitionError | null;
  isSupported: boolean;
}

export function useSpeechRecognition({
  onResult,
  onError,
  language = 'zh-CN',
  continuous = true,
}: UseSpeechRecognitionOptions = {}): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState<SpeechRecognitionError | null>(null);
  const [isSupported, setIsSupported] = useState(true);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef('');

  // 检查浏览器支持
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      setError({
        code: 'NOT_SUPPORTED',
        message: '您的浏览器不支持语音识别功能，请使用 Chrome、Edge 或 Safari 浏览器',
      });
    }
  }, []);

  // 初始化语音识别
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = continuous;
    recognition.interimResults = true;
    recognition.lang = language;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onend = () => {
      setIsListening(false);
      // 如果是连续模式且仍在监听状态，自动重启
      if (continuous && recognitionRef.current) {
        try {
          recognition.start();
        } catch {
          // 可能已经在启动中或已停止
        }
      }
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let final = '';
      let maxConfidence = 0;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript;
        maxConfidence = Math.max(maxConfidence, result[0].confidence);

        if (result.isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      if (final) {
        finalTranscriptRef.current += final;
        setTranscript(finalTranscriptRef.current);
        onResult?.(final, true);
      }

      setInterimTranscript(interim);
      setConfidence(maxConfidence);

      if (interim) {
        onResult?.(interim, false);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const errorInfo: SpeechRecognitionError = {
        code: event.error,
        message: getErrorMessage(event.error),
      };
      setError(errorInfo);
      onError?.(errorInfo);
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [language, continuous, onResult, onError]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;

    try {
      finalTranscriptRef.current = '';
      setTranscript('');
      setInterimTranscript('');
      setConfidence(0);
      recognitionRef.current.start();
    } catch (err) {
      setError({
        code: 'START_ERROR',
        message: '启动语音识别失败，请检查麦克风权限',
      });
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;

    try {
      recognitionRef.current.stop();
    } catch {
      // 忽略停止错误
    }
    setIsListening(false);
  }, []);

  return {
    isListening,
    transcript,
    interimTranscript,
    confidence,
    startListening,
    stopListening,
    error,
    isSupported,
  };
}

function getErrorMessage(code: string): string {
  const errorMessages: Record<string, string> = {
    'no-speech': '未检测到语音，请检查麦克风',
    'aborted': '语音识别被中断',
    'audio-capture': '无法捕获音频，请检查麦克风',
    'network': '网络错误，请检查网络连接',
    'not-allowed': '麦克风权限被拒绝，请在浏览器设置中允许访问麦克风',
    'service-not-allowed': '语音识别服务不可用',
    'bad-grammar': '语法错误',
    'language-not-supported': '不支持该语言',
    'NOT_SUPPORTED': '浏览器不支持语音识别',
    'START_ERROR': '启动失败',
  };
  return errorMessages[code] || '未知错误';
}
