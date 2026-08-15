import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../../services/api";

export default function CertificateVerification() {
  const { certificateId } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function verify() {
      setLoading(true);
      try {
        const response = await API.get(`/verify/certificate/${certificateId}`);
        if (active) setRecord(response.data);
      } catch {
        if (active) setRecord({ valid: false });
      } finally {
        if (active) setLoading(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [certificateId]);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">AURA X Verification</p>
        {loading ? (
          <h1 className="mt-4 text-3xl font-bold">Checking certificate...</h1>
        ) : record?.valid ? (
          <>
            <h1 className="mt-4 text-4xl font-bold text-emerald-300">Certificate Valid</h1>
            <div className="mt-6 space-y-3 text-slate-200">
              <p><span className="text-slate-400">Student:</span> {record.student_name}</p>
              <p><span className="text-slate-400">Course:</span> {record.course}</p>
              <p><span className="text-slate-400">Department:</span> {record.department}</p>
              <p><span className="text-slate-400">Score:</span> {record.score}%</p>
              <p><span className="text-slate-400">Date:</span> {record.issue_date}</p>
              <p><span className="text-slate-400">Certificate ID:</span> {record.certificate_id}</p>
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-4xl font-bold text-rose-300">Certificate Not Found / Invalid</h1>
            <p className="mt-4 text-slate-300">No backend-issued DBMS certificate matches this ID.</p>
          </>
        )}
      </section>
    </main>
  );
}
