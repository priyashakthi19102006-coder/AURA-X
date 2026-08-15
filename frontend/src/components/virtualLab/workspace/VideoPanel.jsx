import { useCallback, useMemo, useState } from "react";
import VideoNotes from "./VideoNotes";
import VideoPlayer from "./VideoPlayer";
import VideoProgress from "./VideoProgress";

function getYoutubeEmbedUrl(sourceUrl) {
  if (!sourceUrl) {
    return null;
  }

  if (sourceUrl.includes("youtube.com/embed/")) {
    return sourceUrl;
  }

  if (sourceUrl.includes("youtu.be/")) {
    const videoId = sourceUrl.split("youtu.be/")[1]?.split("?")[0];
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  }

  if (sourceUrl.includes("youtube.com/watch?v=")) {
    const videoId = sourceUrl.split("watch?v=")[1]?.split("&")[0];
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  }

  return null;
}

function normalizeVideos(experiment) {
  if (!experiment) {
    return [];
  }

  if (Array.isArray(experiment.videos) && experiment.videos.length > 0) {
    return experiment.videos
      .map((video) => ({
        ...video,
        title: video.videoTitle || video.title,
        src: video.videoUrl || video.src,
        type: video.videoType || video.type,
        poster: video.thumbnail || video.poster,
      }))
      .filter((video) => video?.src);
  }

  if (experiment.video?.src) {
    return [experiment.video];
  }

  if (experiment.videoUrl) {
    return [
      {
        type: "youtube",
        src: experiment.videoUrl,
        title: `${experiment.title} Demonstration`,
        description: "Watch the practical workflow for this experiment.",
      },
    ];
  }

  return [];
}

function buildStorageKey(experiment, video, index) {
  return `virtual-lab-video:${experiment?.id || "experiment"}:${video?.src || index}`;
}

export default function VideoPanel({ experiment }) {
  const videos = useMemo(() => normalizeVideos(experiment), [experiment]);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const activeVideo = videos[activeVideoIndex];
  const storageKey = buildStorageKey(experiment, activeVideo, activeVideoIndex);
  const initialSeconds = Number(localStorage.getItem(`${storageKey}:time`) || 0);
  const initialPercentage = Number(
    localStorage.getItem(`${storageKey}:percentage`) || 0
  );
  const initialNotes = localStorage.getItem(`${storageKey}:notes`) || "";
  const [watchedSeconds, setWatchedSeconds] = useState(initialSeconds);
  const [watchedPercentage, setWatchedPercentage] = useState(initialPercentage);
  const [completed, setCompleted] = useState(initialPercentage >= 90);
  const [notes, setNotes] = useState(initialNotes);

  const embedUrl =
    activeVideo?.type === "youtube" || (!activeVideo?.type && activeVideo?.src)
      ? getYoutubeEmbedUrl(activeVideo?.src)
      : null;
  const isPlaceholderVideo = activeVideo?.type === "placeholder";
  const isLocalVideo =
    !isPlaceholderVideo &&
    (activeVideo?.type === "local" || (!embedUrl && activeVideo?.src));
  const hasNextVideo = activeVideoIndex < videos.length - 1;

  const updateProgress = useCallback(
    (currentSeconds, durationSeconds) => {
      const percentage = durationSeconds
        ? Math.min(100, Math.round((currentSeconds / durationSeconds) * 100))
        : 0;

      setWatchedSeconds(currentSeconds);
      setWatchedPercentage(percentage);
      localStorage.setItem(`${storageKey}:time`, String(currentSeconds));
      localStorage.setItem(`${storageKey}:percentage`, String(percentage));

      if (percentage >= 90) {
        setCompleted(true);
      }
    },
    [storageKey]
  );

  const markComplete = useCallback(() => {
    setCompleted(true);
    setWatchedPercentage(100);
    localStorage.setItem(`${storageKey}:percentage`, "100");
  }, [storageKey]);

  function updateNotes(value) {
    setNotes(value);
    localStorage.setItem(`${storageKey}:notes`, value);
  }

  function loadVideo(index) {
    const nextVideo = videos[index];
    const nextStorageKey = buildStorageKey(experiment, nextVideo, index);

    setActiveVideoIndex(index);
    setWatchedSeconds(Number(localStorage.getItem(`${nextStorageKey}:time`) || 0));
    setWatchedPercentage(
      Number(localStorage.getItem(`${nextStorageKey}:percentage`) || 0)
    );
    setCompleted(
      Number(localStorage.getItem(`${nextStorageKey}:percentage`) || 0) >= 90
    );
    setNotes(localStorage.getItem(`${nextStorageKey}:notes`) || "");
  }

  if (!activeVideo) {
    return (
      <div>
        <h2 className="text-3xl font-bold">Video Demonstration</h2>
        <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-900 p-10 text-center">
          <h3 className="text-xl font-semibold">Video unavailable</h3>
          <p className="mt-3 text-slate-300">No trusted video source is configured for this experiment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-700 pb-6">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
          Video Learning
        </p>
        <h2 className="mt-3 text-3xl font-bold">
          {activeVideo.title || `${experiment?.title || "Experiment"} Video`}
        </h2>
        <p className="mt-2 max-w-3xl text-slate-300">
          {activeVideo.description ||
            "Watch the practical workflow, track your progress, and keep notes while learning."}
        </p>
      </header>

      {videos.length > 1 ? (
        <div className="rounded-2xl bg-slate-700/70 p-5">
          <label className="text-sm font-semibold text-slate-300" htmlFor="video-select">
            Current Video
          </label>
          <select
            id="video-select"
            value={activeVideoIndex}
            onChange={(event) => loadVideo(Number(event.target.value))}
            className="mt-3 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400"
          >
            {videos.map((video, index) => (
              <option key={`${video.src}-${index}`} value={index}>
                {video.title || `Video ${index + 1}`}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {isPlaceholderVideo ? (
        <section className="overflow-hidden rounded-3xl bg-slate-950 ring-1 ring-slate-700">
          <div className="flex aspect-video flex-col items-center justify-center p-8 text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
              Video unavailable
            </p>
            <h3 className="mt-3 text-2xl font-bold text-white">
              No trusted video source configured
            </h3>
            <p className="mt-3 max-w-2xl text-slate-300">
              This experiment has no playable department-approved video URL yet.
            </p>
          </div>
        </section>
      ) : (
        <VideoPlayer
          video={activeVideo}
          embedUrl={embedUrl}
          isLocalVideo={isLocalVideo}
          storageKey={storageKey}
          watchedSeconds={watchedSeconds}
          onProgress={updateProgress}
          onEnded={markComplete}
        />
      )}

      <VideoProgress
        watchedPercentage={watchedPercentage}
        completed={completed}
        onMarkComplete={markComplete}
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => loadVideo(activeVideoIndex + 1)}
          disabled={!hasNextVideo}
          className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next Video
        </button>
      </div>

      <VideoNotes notes={notes} onChange={updateNotes} />
    </div>
  );
}
