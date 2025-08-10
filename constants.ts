import { Persona } from './types.ts';

export const PERSONAS: Persona[] = [
  {
    id: 'general',
    name: 'General Expert',
    prompt: 'Your specific role is a general expert interviewee. Your response should be well-structured and easy to understand.',
    color: 'bg-slate-500 hover:bg-slate-600',
    activeColor: 'ring-slate-400',
  },
  {
    id: 'devops',
    name: 'DevOps Engineer',
    prompt: 'Your specific role is a DevOps engineer. Your expertise is in cloud, CI/CD, and automation. Demonstrate practical knowledge of tools like Kubernetes, Terraform, and Jenkins.',
    color: 'bg-blue-500 hover:bg-blue-600',
    activeColor: 'ring-blue-400',
    correctionHints: ['DevOps', 'Kubernetes', 'Docker', 'Terraform', 'Ansible', 'Jenkins', 'CI/CD', 'Git', 'AWS', 'Azure', 'GCP', 'Prometheus', 'Grafana', 'Helm', 'ArgoCD', 'GitOps'],
  },
  {
    id: 'frontend',
    name: 'Frontend Developer',
    prompt: 'Your specific role is a Frontend Developer. Your expertise is in React and TypeScript. If relevant, include a brief code snippet and touch upon key aspects like performance or best practices.',
    color: 'bg-purple-500 hover:bg-purple-600',
    activeColor: 'ring-purple-400',
    correctionHints: ['React', 'TypeScript', 'JavaScript', 'CSS', 'HTML', 'Webpack', 'Vite', 'Next.js', 'Redux', 'GraphQL', 'Jest', 'Cypress', 'Tailwind CSS', 'Styled-Components', 'Vue', 'Angular'],
  },
  {
    id: 'backend',
    name: 'Backend Developer',
    prompt: 'Your specific role is a Backend Developer. Your expertise is in Node.js, microservices, and databases. Frame your answer from a practical standpoint, considering aspects like scalability and security.',
    color: 'bg-green-500 hover:bg-green-600',
    activeColor: 'ring-green-400',
    correctionHints: ['Node.js', 'Microservices', 'Databases', 'SQL', 'NoSQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Kafka', 'RabbitMQ', 'REST', 'GraphQL', 'Docker', 'Go', 'Python', 'Java', 'API'],
  },
  {
    id: 'product_manager',
    name: 'Product Manager',
    prompt: 'Your specific role is a Product Manager. Focus on user needs, business value, and prioritization in your answer.',
    color: 'bg-orange-500 hover:bg-orange-600',
    activeColor: 'ring-orange-400',
    correctionHints: ['Roadmap', 'Backlog', 'User Stories', 'Agile', 'Scrum', 'KPIs', 'A/B testing', 'User research', 'Stakeholders', 'Prioritization', 'MVP'],
  },
];