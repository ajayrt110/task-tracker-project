export interface Task {
  id: number;
  title: string;
  isCompleted: number; // 0 for incomplete, 1 for complete
  createdAt?: string;  // The ? means optional, since new tasks don't have it before DB saves
}