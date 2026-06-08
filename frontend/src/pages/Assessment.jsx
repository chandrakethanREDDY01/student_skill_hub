import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { submitAssessment } from '../api/client';

const SKILLS = [
  'Python','Java','DSA','SQL','Web Development','Machine Learning','Communication','Git','REST APIs',
  'Excel','Statistics','Data Visualization','JavaScript','HTML/CSS','React','Deep Learning',
  'Problem Solving','Node.js','Linux','Docker','CI/CD','AWS','Azure','GCP','Kubernetes',
  'ETL','Testing','Automation','Agile','Product Strategy','Scripting','Responsive Design',
  'Networking','Roadmapping','User Research','C/C++',
];

const ROLES = [
  'Software Developer','Data Analyst','ML Engineer','Web Developer','Full Stack Developer',
  'Frontend Developer','Backend Developer','DevOps Engineer','Cloud Engineer',
  'Product Manager','Data Engineer','QA / Test Engineer',
];

export default function Assessment() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [skills, setSkills] = useState([]);
  const [careerGoal, setCareerGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const toggleSkill = (s) => {
    setSkills(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  };

  const handleSubmit = async () => {
    if (!careerGoal) {
      setError('Please select a career goal.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await submitAssessment({
        name: name || 'User',
        skills,
        careerGoal
      });

      const payload = {
        skillGap: res.skillGap,
        name: name || 'User',
        careerGoal,
        userId: res.userId,
      };

      sessionStorage.setItem('assessment', JSON.stringify(payload));
      navigate('/dashboard');

    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- PROGRESS ---------------- */
  const progress =
    skills.length > 0 && careerGoal
      ? 100
      : skills.length > 0
      ? 70
      : 30;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white">

      <div className="max-w-3xl mx-auto px-6 py-12">

        {/* HEADER */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-10">
          <Link to="/" className="text-gray-400 hover:text-white text-sm mb-6 inline-block">
            ← Back
          </Link>

          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Skill Assessment
          </h1>

          <p className="text-gray-400 mt-2">
            Select your skills and get a personalized roadmap
          </p>
        </motion.div>

        {/* CARD */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-xl">

          {/* PROGRESS BAR */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>Profile Completion</span>
              <span>{progress}%</span>
            </div>

            <div className="w-full bg-white/10 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* NAME */}
          <div className="mb-6">
            <label className="text-gray-300 text-sm mb-2 block">
              Your Name
            </label>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-3 rounded-xl bg-[#1e293b] border border-white/10 focus:border-indigo-500 outline-none"
            />
          </div>

          {/* AI MESSAGE */}
          {skills.length > 0 && (
            <div className="mb-6 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-sm text-indigo-300">
              Based on your skills, we’ll generate a personalized roadmap 🚀
            </div>
          )}

          {/* SKILLS */}
          <div className="mb-8">
            <label className="text-gray-300 text-sm mb-3 block">
              Select Skills ({skills.length})
            </label>

            {/* SEARCH */}
            <input
              placeholder="Search skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mb-4 w-full px-4 py-2 rounded-xl bg-[#1e293b] border border-white/10"
            />

            <div className="flex flex-wrap gap-3">
              {SKILLS.filter(s =>
                s.toLowerCase().includes(search.toLowerCase())
              ).map((s) => (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  key={s}
                  onClick={() => toggleSkill(s)}
                  className={`px-4 py-2 rounded-full text-sm transition ${
                    skills.includes(s)
                      ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg"
                      : "bg-white/5 text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {s}
                </motion.button>
              ))}
            </div>
          </div>

          {/* ROLES */}
          <div className="mb-8">
            <label className="text-gray-300 text-sm mb-3 block">
              Choose Career Goal
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ROLES.map((r) => (
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  key={r}
                  onClick={() => setCareerGoal(r)}
                  className={`cursor-pointer p-4 rounded-2xl border transition ${
                    careerGoal === r
                      ? "border-indigo-500 bg-indigo-500/10 shadow-lg"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  {r}
                </motion.div>
              ))}
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <p className="text-red-400 mb-4">{error}</p>
          )}

          {/* BUTTON */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 font-semibold 
            hover:scale-[1.03] hover:shadow-xl hover:shadow-indigo-500/30 transition-all"
          >
            {loading ? "Analyzing your skills..." : "Generate My Roadmap 🚀"}
          </button>

        </div>
      </div>
    </div>
  );
}