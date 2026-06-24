export interface Template {
  id: string;
  name: string;
  description: string;
  code: string;
}

export interface SelectionRange {
  start: number;
  end: number;
  line: number;
}

