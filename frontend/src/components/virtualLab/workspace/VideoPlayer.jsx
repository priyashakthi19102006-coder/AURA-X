import { useEffect, useRef, useState } from "react";

function buildYoutubeUrl(embedUrl, resumeSeconds) {
  if (!embedUrl) {
    return "";
  }

  try {
    const url = new URL(embedUrl);
    if (resumeSeconds > 0) {
      url.searchParams.set("start", String(Math.floor(resumeSeconds)));
    }
    url.searchParams.set("rel", "0");
    return url.toString();
  } catch {
    return embedUrl;
  }
}

export default function VideoPlayer({
  video,
  embedUrl,
  isLocalVideo,
  storageKey,
  watchedSeconds,
  onProgress,
  onEnded,
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const youtubeStartedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const sources =
    video?.sources?.length > 0
      ? video.sources
      : [{ src: video?.src, mimeType: video?.mimeType || "video/mp4" }];
  const youtubeUrl = buildYoutubeUrl(embedUrl, watchedSeconds);

  useEffect(() => {
    const player = videoRef.current;

    if (!player || !isLocalVideo) {
      return undefined;
    }

    const savedTime = Number(localStorage.getItem(`${storageKey}:time`) || 0);

    function resumePlayback() {
      setLoading(false);
      if (savedTime > 0 && savedTime < player.duration) {
        player.currentTime = savedTime;
      }
      player.removeEventListener("loadedmetadata", resumePlayback);
    }

    function trackProgress() {
      if (!player.duration) {
        return;
      }

      localStorage.setItem(`${storageKey}:time`, String(player.currentTime));
      onProgress(player.currentTime, player.duration);
    }

    player.addEventListener("loadedmetadata", resumePlayback);
    player.addEventListener("timeupdate", trackProgress);
    player.addEventListener("ended", onEnded);
    player.addEventListener("error", () => {
      setLoading(false);
      setError("Unable to load this video source.");
    });

    return () => {
      player.removeEventListener("loadedmetadata", resumePlayback);
      player.removeEventListener("timeupdate", trackProgress);
      player.removeEventListener("ended", onEnded);
    };
  }, [isLocalVideo, onEnded, onProgress, storageKey]);

  useEffect(() => {
    if (!embedUrl || isLocalVideo) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      if (youtubeStartedRef.current) {
        onProgress(watchedSeconds + 1, video?.durationSeconds || 600);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [embedUrl, isLocalVideo, onProgress, video?.durationSeconds, watchedSeconds]);

  function openFullscreen() {
    containerRef.current?.requestFullscreen?.();
  }

  function startYoutubeProgress() {
    youtubeStartedRef.current = true;
    setLoading(false);
  }

  return (
    <section className="space-y-4">
      <div
        ref={containerRef}
        className="overflow-hidden rounded-3xl bg-slate-950 ring-1 ring-slate-700"
      >
        <div className="relative aspect-video w-full bg-black">
          {loading ? (
            <div className="absolute flex aspect-video w-full items-center justify-center bg-slate-950 text-sm text-slate-300">
              Loading video...
            </div>
          ) : null}
          {embedUrl ? (
            <iframe
              title={video.title}
              src={youtubeUrl}
              onLoad={startYoutubeProgress}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : null}

          {isLocalVideo ? (
            <video
              ref={videoRef}
              controls
              preload="metadata"
              poster={video.poster}
              className="h-full w-full"
            >
              {sources.map((source) => (
                <source
                  key={`${source.src}-${source.mimeType || "video/mp4"}`}
                  src={source.src}
                  type={source.mimeType || "video/mp4"}
                />
              ))}
              Your browser does not support the video tag.
            </video>
          ) : null}
        </div>
      </div>

      {error ? <p className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p> : null}

      <div className="flex justify-end">
        {embedUrl ? (
          <a
            href={video?.src}
            target="_blank"
            rel="noreferrer"
            className="mr-3 rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
          >
            Watch on YouTube
          </a>
        ) : null}
        <button
          type="button"
          onClick={openFullscreen}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          Fullscreen
        </button>
      </div>
    </section>
  );
}
