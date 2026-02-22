export interface AnalysisRequest {
  files: string[];
  description: string;
}

export interface ModuleAnalysis {
  name: string;
  riskLevel: 'low' | 'medium' | 'high';
  affectedFiles: string[];
  testSuggestions: string[];
}

export interface AnalysisResult {
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  modules: ModuleAnalysis[];
  suggestedTests: string[];
  confidence: number;
}

// File pattern mappings for different modules
const fileModuleMap: Record<string, string[]> = {
  auth: ['auth', 'login', 'signup', 'session', 'token', 'jwt', 'password'],
  database: ['db', 'database', 'query', 'sql', 'schema', 'migration', 'model'],
  api: ['api', 'endpoint', 'route', 'handler', 'controller', 'service'],
  ui: ['component', 'page', 'layout', 'style', 'css', 'theme', 'button', 'form'],
  utils: ['util', 'helper', 'lib', 'constants', 'config', 'types'],
};

// Risk weights for different file types
const fileRiskWeights: Record<string, number> = {
  auth: 10,
  database: 8,
  api: 7,
  utils: 5,
  ui: 3,
};

// Test case templates
const testCaseTemplates: Record<string, string[]> = {
  auth: [
    'Test invalid credentials rejection',
    'Test session invalidation on logout',
    'Test token expiration handling',
    'Test concurrent login attempts',
    'Test permission-based access control',
  ],
  database: [
    'Test data integrity after migrations',
    'Test rollback scenarios',
    'Test query performance',
    'Test data consistency across replicas',
    'Test backup and recovery',
  ],
  api: [
    'Test endpoint availability',
    'Test rate limiting',
    'Test error response formats',
    'Test data validation',
    'Test API versioning',
  ],
  ui: [
    'Test responsive design on mobile',
    'Test accessibility compliance',
    'Test form validation',
    'Test loading states',
    'Test error boundaries',
  ],
  utils: [
    'Test utility function edge cases',
    'Test type safety',
    'Test error handling',
    'Test performance benchmarks',
    'Test dependency interactions',
  ],
};

// Keywords that amplify risk in description
const riskAmplifiers: Record<string, number> = {
  critical: 2.0,
  security: 2.0,
  payment: 1.8,
  auth: 1.8,
  production: 1.6,
  database: 1.5,
  migration: 1.5,
  breaking: 1.4,
  delete: 1.3,
  urgent: 1.2,
};

function classifyFile(filename: string): string {
  const lower = filename.toLowerCase();
  for (const [module, patterns] of Object.entries(fileModuleMap)) {
    if (patterns.some((pattern) => lower.includes(pattern))) {
      return module;
    }
  }
  return 'utils';
}

function calculateFileRisk(filename: string): number {
  const module = classifyFile(filename);
  return fileRiskWeights[module] || 5;
}

function analyzeDescription(description: string): number {
  let multiplier = 1.0;
  const lower = description.toLowerCase();

  for (const [keyword, factor] of Object.entries(riskAmplifiers)) {
    if (lower.includes(keyword)) {
      multiplier = Math.max(multiplier, factor);
    }
  }

  return multiplier;
}

export function analyzeImpact(request: AnalysisRequest): AnalysisResult {
  const modules = new Map<string, ModuleAnalysis>();
  const descriptionMultiplier = analyzeDescription(request.description);

  // Group files by module
  let totalRisk = 0;
  for (const file of request.files) {
    const module = classifyFile(file);
    const fileRisk = calculateFileRisk(file);

    if (!modules.has(module)) {
      modules.set(module, {
        name: module,
        riskLevel: 'low',
        affectedFiles: [],
        testSuggestions: testCaseTemplates[module] || [],
      });
    }

    const mod = modules.get(module)!;
    mod.affectedFiles.push(file);
    totalRisk += fileRisk;
  }

  // Calculate raw risk score (0-100)
  let baseRiskScore = Math.min(
    100,
    (totalRisk / request.files.length) * 10
  );

  // Apply description multiplier
  const finalRiskScore = Math.min(
    100,
    baseRiskScore * descriptionMultiplier
  );

  // Determine risk level
  let riskLevel: 'low' | 'medium' | 'high';
  if (finalRiskScore < 30) {
    riskLevel = 'low';
  } else if (finalRiskScore < 65) {
    riskLevel = 'medium';
  } else {
    riskLevel = 'high';
  }

  // Update module risk levels based on final risk
  for (const mod of modules.values()) {
    const moduleAvgRisk = mod.affectedFiles.reduce(
      (sum, file) => sum + calculateFileRisk(file),
      0
    ) / mod.affectedFiles.length;

    if (moduleAvgRisk >= 8) {
      mod.riskLevel = 'high';
    } else if (moduleAvgRisk >= 5) {
      mod.riskLevel = 'medium';
    } else {
      mod.riskLevel = 'low';
    }
  }

  // Collect suggested tests
  const suggestedTests = new Set<string>();
  for (const mod of modules.values()) {
    mod.testSuggestions.forEach((test) => suggestedTests.add(test));
  }

  // Calculate confidence (60-99%)
  // Higher confidence with more files analyzed, lower if description is vague
  const fileConfidence = Math.min(20, request.files.length * 3);
  const descriptionConfidence = request.description.length > 20 ? 15 : 5;
  const confidence = Math.min(99, 60 + fileConfidence + descriptionConfidence);

  return {
    riskScore: Math.round(finalRiskScore),
    riskLevel,
    modules: Array.from(modules.values()),
    suggestedTests: Array.from(suggestedTests),
    confidence,
  };
}
