import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResumeUploader from '../components/ResumeUploader';
import { motion } from 'framer-motion';
import axios from 'axios';

const ResumeAnalysis = () => {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleAnalysisComplete = (result) => {
    setAnalysisResult(result.data);
  };

  const handleGenerateRoadmap = async (role) => {
    setLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

      const response = await axios.post(`${API_URL}/api/resume/generate-roadmap`, {
        skills: analysisResult.extractedSkills.technical,
        careerGoal: role.role || "Software Developer",
        missingSkills: role.missingSkills || []
      });

      if (response.data.success) {
        sessionStorage.setItem('generatedRoadmap', JSON.stringify(response.data.roadmap));
        sessionStorage.setItem('careerGoal', role.role);

        navigate('/roadmap');
      } else {
        setError(response.data.error || 'Failed to generate roadmap');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate roadmap');
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------- Resume Score (NEW FEATURE) ---------------------- */
  const getResumeScore = () => {
    const skills = analysisResult?.extractedSkills?.technical?.length || 0;
    const exp = analysisResult?.experienceYears || 0;

    let score = skills * 5 + exp * 10;
    return Math.min(score, 100);
  };

  if (!analysisResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 py-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            📄 Resume Analyzer
          </h1>
          <p className="text-gray-600 mb-6">
            Upload your resume and get AI-powered insights
          </p>

          <ResumeUploader onAnalysisComplete={handleAnalysisComplete} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 py-12">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <button
          onClick={() => setAnalysisResult(null)}
          className="mb-4 text-blue-600 hover:underline"
        >
          ← Upload Another Resume
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8">

          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            📊 Resume Analysis
          </h1>

          {/* 🔥 Resume Score */}
          <div className="mb-6">
            <p className="text-lg font-semibold text-gray-700">Resume Score</p>
            <div className="w-full bg-gray-200 h-3 rounded-full mt-2">
              <div
                className="bg-gradient-to-r from-green-400 to-blue-500 h-3 rounded-full"
                style={{ width: `${getResumeScore()}%` }}
              />
            </div>
            <p className="text-sm mt-1 text-gray-600">{getResumeScore()}/100</p>
          </div>

          {/* Technical Skills */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              🛠 Technical Skills
            </h2>

            <div className="flex flex-wrap gap-2">
              {analysisResult.extractedSkills?.technical?.map((skill, i) => (
                <span key={i} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Soft Skills */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              💬 Soft Skills
            </h2>

            <div className="flex flex-wrap gap-2">
              {analysisResult.extractedSkills?.soft?.map((skill, i) => (
                <span key={i} className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-100 p-4 rounded-lg">
              <p className="text-gray-500">Experience</p>
              <p className="text-2xl font-bold text-gray-900">
                {analysisResult.experienceYears}+ years
              </p>
            </div>

            <div className="bg-gray-100 p-4 rounded-lg">
              <p className="text-gray-500">Education</p>
              <p className="text-lg font-semibold text-gray-900">
                {analysisResult.educationLevel}
              </p>
            </div>
          </div>

          {/* Suggested Roles */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-3">
              💼 Suggested Job Roles
            </h2>

            {analysisResult.suggestedRoles?.map((role, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.02 }}
                className="bg-gray-50 border rounded-xl p-4 mb-4 shadow-sm"
              >
                <div className="flex justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {role.role || "Software Developer"}
                  </h3>

                  <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">
                    {role.matchPercentage}% Match
                  </span>
                </div>

                {/* Skill Match Bar */}
                <div className="w-full bg-gray-200 h-2 rounded-full mb-3">
                  <div
                    className="bg-gradient-to-r from-purple-400 to-indigo-500 h-2 rounded-full"
                    style={{ width: `${role.matchPercentage}%` }}
                  />
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {role.matchedSkills?.slice(0, 5).map((skill, j) => (
                    <span key={j} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      {skill}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => handleGenerateRoadmap(role)}
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-lg hover:scale-105 transition"
                >
                  🚀 Generate Smart Roadmap
                </button>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ResumeAnalysis;