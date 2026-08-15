export default function VideoNotes({ notes, onChange }) {
  return (
    <section className="rounded-2xl bg-slate-700/70 p-5">
      <h3 className="text-xl font-semibold text-white">Notes</h3>
      <textarea
        value={notes}
        onChange={(event) => onChange(event.target.value)}
        rows={8}
        placeholder="Write key observations, timestamps, or doubts from this video."
        className="mt-4 w-full resize-y rounded-2xl border border-slate-600 bg-slate-900 p-4 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
      />
    </section>
  );
}
