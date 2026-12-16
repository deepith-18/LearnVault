import React, { useEffect, useState, Suspense } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { detectPlatform } from '@/lib/utils';
import { Loader2, CheckCircle2, BookmarkPlus } from 'lucide-react';

function CaptureContent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { saveResource, addToast } = useApp();
  const [status, setStatus] = useState<'processing' | 'saved' | 'idle'>('processing');

  useEffect(() => {
    const rawUrl = searchParams.get('url') || '';
    const rawText = searchParams.get('text') || '';
    const rawTitle = searchParams.get('title') || '';

    // Extract URL if embedded in text
    let targetUrl = rawUrl;
    if (!targetUrl && rawText) {
      const urlMatch = rawText.match(/https?:\/\/[^\s]+/i);
      if (urlMatch) {
        targetUrl = urlMatch[0];
      }
    }

    if (targetUrl) {
      const platform = detectPlatform(targetUrl);
      const title = rawTitle || `Saved Link (${new Date().toLocaleDateString()})`;

      saveResource({
        url: targetUrl,
        title,
        platform,
        why_saved: rawText && rawText !== targetUrl ? rawText : 'Shared from mobile device',
        priority: 'medium',
        status: 'to_watch',
        estimated_duration_minutes: 20,
      });

      setStatus('saved');
      addToast({
        title: 'Shared link saved to LearnVault!',
        message: targetUrl,
        type: 'success',
      });

      setTimeout(() => {
        navigate('/library');
      }, 1500);
    } else {
      setStatus('idle');
    }
  }, [searchParams, saveResource, addToast, navigate]);

  return (
    <div className="max-w-md mx-auto my-12 p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4">
      {status === 'processing' && (
        <>
          <Loader2 className="w-10 h-10 text-brand-400 animate-spin mx-auto" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Saving shared content...</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Capturing link and detecting platform...</p>
        </>
      )}

      {status === 'saved' && (
        <>
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Saved to LearnVault!</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Redirecting to your Learning Library...</p>
        </>
      )}

      {status === 'idle' && (
        <>
          <BookmarkPlus className="w-10 h-10 text-brand-400 mx-auto" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">No share parameters detected</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Use the share sheet from Instagram, YouTube, or your mobile browser to send links here.
          </p>
          <button
            onClick={() => navigate('/')}
            className="mt-3 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-medium"
          >
            Go to Dashboard
          </button>
        </>
      )}
    </div>
  );
}

export default function MobileCapturePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400">Loading capture module...</div>}>
      <CaptureContent />
    </Suspense>
  );
}
