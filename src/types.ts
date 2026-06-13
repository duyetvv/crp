export interface StepInfo {
  id: number;
  title: string;
  shortDesc: string;
  detailedExplanation: string;
  statusText: string;
  networkStatus: 'idle' | 'downloading' | 'failed' | 'completed';
  parserStatus: 'idle' | 'parsing' | 'paused' | 'completed';
  performanceImpact: string;
  bestPractice: string;
  codeSnippet: string;
  highlightLines: number[];
}

export interface SimNode {
  id: string;
  label: string;
  type: 'element' | 'text' | 'css-rule' | 'combined';
  status: 'pending' | 'active' | 'inactive';
  children?: SimNode[];
  cssProps?: Record<string, string>;
}
