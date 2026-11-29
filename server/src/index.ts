import express from "express";

const app = express();

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "Akanksha Portfolio API is running"
  });
});

const PORT = Number(process.env.PORT ?? 4000);



const projects = [
  {
    id: 1,
    title: 'Multiple Partial Capture',
    description:
      'Built payment capture workflows with frontend validation and REST API integration while preserving existing payment flows.',
    technologies: ['Angular', 'TypeScript', 'REST APIs'],
    highlights: [
      'Developed a dedicated UI for multiple partial captures.',
      'Integrated API changes and frontend validations.',
      'Preserved the existing full-capture workflow.',
      'Supported controlled rollout using feature flags.',
    ],
  },
  {
    id: 2,
    title: 'Runtime Configuration Manager',
    description:
      'Developed configuration management UI and runtime configuration loading features for enterprise applications.',
    technologies: ['React', 'TypeScript', 'REST APIs'],
    highlights: [
      'Developed configuration management UI features using React.',
      'Worked with environment-specific configuration loading.',
      'Implemented retry and fallback handling.',
    ],
  },
  {
    id: 3,
    title: 'Transaction List Optimization',
    description:
      'Improved transaction browsing through search, date-based filtering, and pagination.',
    technologies: ['Angular', 'TypeScript', 'REST APIs'],
    highlights: [
      'Implemented search and filtering functionality.',
      'Added pagination for large transaction datasets.',
      'Improved loading, empty, and error states.',
    ],
  },
];

app.get('/api/projects', (req, res) => {
  res.status(200).json(projects);
});


app.get('/api/projects/:id', (req, res) => {
  const rawId = req.params.id;
  const projectId = Number(rawId);

  // Validate the project ID
  if (
    !/^[1-9]\d*$/.test(rawId) ||
    !Number.isSafeInteger(projectId)
  ) {
    return res.status(400).json({
      message: 'Invalid project ID',
    });
  }

  // Find the requested project
  const project = projects.find(
    (item) => item.id === projectId
  );

  // Handle a missing project
  if (!project) {
    return res.status(404).json({
      message: 'Project not found',
    });
  }

  // Return the matching project
  return res.status(200).json(project);
});



app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});