import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { generateRoadmap } from '../api/client';

export default function Roadmap() {
  const navigate = useNavigate();

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completedWeeks, setCompletedWeeks] = useState([]);

  useEffect(() => {
    const raw = sessionStorage.getItem('assessment');

    if (!raw) {
      navigate('/assessment');
      return;
    }

    const data = JSON.parse(raw);
    const { skillGap, careerGoal } = data;

    generateRoadmap({
      skills: skillGap.userSkills,
      careerGoal,
      missingSkills: skillGap.missingSkills,
    })
      .then((res) => {
        console.log("API RESPONSE:", res);
        setRoadmap(res.roadmap); // ✅ FIXED
      })
      .catch((err) =>
        setError(
          err.response?.data?.error ||
          err.message ||
          'Failed to generate roadmap'
        )
      )
      .finally(() => setLoading(false));
  }, [navigate]);

  /* ---------------------- Loading ---------------------- */
  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Generating your personalized roadmap...</p>
        </div>
      </div>
    );
  }

  /* ---------------------- Error ---------------------- */
  if (error) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center px-6">
        <div className="glass rounded-2xl p-8 max-w-md text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Link to="/dashboard" className="text-brand-400 hover:underline">
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  /* ---------------------- No Data ---------------------- */
  if (!roadmap || !roadmap.weeks) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <p className="text-gray-400">No roadmap available.</p>
      </div>
    );
  }

  const weeks = roadmap.weeks;

  /* ---------------------- Progress ---------------------- */
  const progress = Math.round((completedWeeks.length / weeks.length) * 100);

  const toggleComplete = (week) => {
    setCompletedWeeks((prev) =>
      prev.includes(week)
        ? prev.filter((w) => w !== week)
        : [...prev, week]
    );
  };

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="relative z-10 max-w-3xl mx-auto px-6 py-12">

        {/* Header */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-10">
          <Link to="/dashboard" className="text-gray-400 hover:text-white text-sm mb-6 inline-block">
            ← Back to dashboard
          </Link>

          <h1 className="text-3xl font-bold text-white mb-4">
            Your learning roadmap
          </h1>

          {/* Progress Bar */}
          <div className="w-full bg-gray-800 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-brand-500 to-indigo-500 h-3 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-gray-400 mt-2">
            Progress: {progress}%
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          <div className="absolute left-[19px] top-0 bottom-0 w-px bg-white/10" />

          <div className="space-y-8">
            {weeks.map((w, i) => (
              <motion.div
                key={w.week}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="relative flex gap-6"
              >
                {/* Circle */}
                <div
                  onClick={() => toggleComplete(w.week)}
                  className={`cursor-pointer w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${
                    completedWeeks.includes(w.week)
                      ? "bg-green-500"
                      : "bg-gradient-to-br from-brand-500 to-indigo-500"
                  }`}
                >
                  {w.week}
                </div>

                {/* Content */}
                <div className="flex-1 glass rounded-2xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-3">
                    {w.title}
                  </h2>

                  <ul className="space-y-2 mb-4">
                    {(w.topics || []).map((t, j) => (
                      <li key={j} className="text-gray-300 text-sm">
                        • {t}
                      </li>
                    ))}
                  </ul>

                  <p className="text-sm text-brand-300 font-medium">
                    Practice: {w.practice}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <Link to="/" className="text-gray-400 hover:text-white text-sm">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}