import axios from 'axios';

/* ---------------- MOCK DATA ---------------- */

const MOCK_JOBS = {
  "Software Developer": [
    {
      title: "Frontend Developer",
      company: "Tech Corp",
      location: "Remote",
      type: "Full-time",
      url: "#"
    },
    {
      title: "Backend Developer",
      company: "Innovate Ltd",
      location: "Bangalore",
      type: "Full-time",
      url: "#"
    }
  ],

  "Data Analyst": [
    {
      title: "Junior Data Analyst",
      company: "DataWorks",
      location: "Remote",
      type: "Full-time",
      url: "#"
    }
  ]
};

const MOCK_INTERNSHIPS = {
  "Software Developer": [
    {
      title: "Software Intern",
      company: "Google",
      location: "Remote",
      duration: "3 months",
      stipend: "₹40k/month",
      url: "#"
    }
  ]
};

/* ---------------- NORMALIZE ROLE ---------------- */

const normalizeRole = (role) => {
  if (!role) return "Software Developer";

  const r = role.toLowerCase();

  if (r.includes("frontend")) return "Software Developer";
  if (r.includes("backend")) return "Software Developer";
  if (r.includes("full")) return "Software Developer";
  if (r.includes("developer")) return "Software Developer";
  if (r.includes("data")) return "Data Analyst";

  return "Software Developer";
};

/* ---------------- SMART JOB RECOMMENDER ---------------- */

export const getRealJobRecommendations = async (jobRole, location = "Remote") => {

  const normalizedRole = normalizeRole(jobRole);

  /* ---------- OPTION 1: REAL API (if available) ---------- */
  try {
    if (process.env.RAPIDAPI_KEY) {
      const options = {
        method: 'GET',
        url: 'https://jsearch.p.rapidapi.com/search',
        params: {
          query: jobRole,
          location,
          num_pages: '1'
        },
        headers: {
          'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
          'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
        }
      };

      const response = await axios.request(options);

      return response.data.data.slice(0, 5).map(job => ({
        title: job.job_title,
        company: job.employer_name,
        location: job.job_city || job.job_country,
        type: job.job_employment_type,
        url: job.job_apply_link
      }));
    }

  } catch (err) {
    console.error("Job API failed, using fallback");
  }

  /* ---------- OPTION 2: SMART MOCK ---------- */

  if (MOCK_JOBS[normalizedRole]) {
    return MOCK_JOBS[normalizedRole];
  }

  /* ---------- OPTION 3: DEFAULT FALLBACK ---------- */

  return [
    {
      title: `${jobRole || "Software Developer"} (Entry Level)`,
      company: "Startup Hub",
      location: "Remote",
      type: "Full-time",
      url: "#"
    }
  ];
};

/* ---------------- INTERNSHIPS ---------------- */

export const getInternshipRecommendations = async (jobRole) => {

  const normalizedRole = normalizeRole(jobRole);

  if (MOCK_INTERNSHIPS[normalizedRole]) {
    return MOCK_INTERNSHIPS[normalizedRole];
  }

  return [
    {
      title: `${jobRole || "Software"} Intern`,
      company: "Tech Startup",
      location: "Remote",
      duration: "3 months",
      stipend: "₹20k/month",
      url: "#"
    }
  ];
};