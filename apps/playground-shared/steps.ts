/** The steps of the steppers in both playgrounds and Storybooks. */
export const deploySteps = [
  { id: 'choose', label: 'Choose a version', description: '1.2.0' },
  { id: 'check', label: 'Check the settings' },
  { id: 'approve', label: 'Ask for approval', description: 'Two people' },
  { id: 'deploy', label: 'Deploy' },
];
export const failedSteps = deploySteps.map((step) => (step.id === 'check' ? { ...step, error: true } : step));
