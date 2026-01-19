/**
 * Commitlint Configuration for A2A Protocol Training Course
 *
 * Enforces Conventional Commits standard for this training course project.
 *
 * @see https://commitlint.js.org/
 * @see https://www.conventionalcommits.org/
 */
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Header max length: 100 characters
    'header-max-length': [2, 'always', 100],

    // Type must be one of the allowed types
    'type-enum': [
      2,
      'always',
      [
        'feat',     // New feature or module
        'fix',      // Bug fix
        'docs',     // Documentation only
        'style',    // Formatting, whitespace
        'refactor', // Code restructuring
        'perf',     // Performance improvement
        'test',     // Adding/updating tests
        'build',    // Build system/dependencies
        'ci',       // CI/CD changes
        'chore',    // Maintenance tasks
        'example',  // Example code updates
        'exercise', // Exercise updates
      ],
    ],

    // Type must be lowercase
    'type-case': [2, 'always', 'lower-case'],

    // Type cannot be empty
    'type-empty': [2, 'never'],

    // Scope must be one of the allowed scopes (A2A training course specific)
    'scope-enum': [
      2,
      'always',
      [
        // Training Modules
        'module-01',
        'module-02',
        'module-03',
        'module-04',
        'module-05',
        'module-06',
        'module-07',
        'module-08',
        'modules',

        // Examples
        'weather-agent',
        'flight-agent',
        'hotel-agent',
        'currency-agent',
        'trip-planner',
        'secure-agent',
        'multimodal-agent',
        'long-running-task',
        'examples',

        // Exercises
        'exercises',
        'calculator',
        'echo-agent',

        // A2A Concepts
        'agent-card',
        'task',
        'message',
        'artifact',
        'discovery',
        'authentication',
        'streaming',
        'security',
        'transport',

        // Documentation
        'docs',
        'readme',
        'quickstart',
        'terminology',
        'course-summary',

        // Configuration
        'config',
        'package',
        'build',
        'deps',
        'husky',
        'commitlint',
        'eslint',
        'prettier',

        // Infrastructure
        'ci',
        'deploy',
        'scripts',
        'docker',

        // Common
        'common',
        'utils',
        'types',
        'testing',
      ],
    ],

    // Scope must be lowercase
    'scope-case': [2, 'always', 'lower-case'],

    // Subject cannot be empty
    'subject-empty': [2, 'never'],

    // Subject must be lowercase (first letter can be uppercase for clarity)
    'subject-case': [1, 'always', ['lower-case', 'sentence-case']],

    // Subject cannot end with period
    'subject-full-stop': [2, 'never', '.'],

    // Body must have blank line before it
    'body-leading-blank': [2, 'always'],

    // Body line max length: 72 characters (warning only)
    'body-max-line-length': [1, 'always', 72],

    // Footer must have blank line before it
    'footer-leading-blank': [2, 'always'],

    // Footer line max length: 100 characters (warning only)
    'footer-max-line-length': [1, 'always', 100],
  },
};
