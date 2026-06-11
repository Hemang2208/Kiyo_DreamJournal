export type DreamType = 'normal' | 'lucid' | 'nightmare' | 'recurring';

export type MoodType = 'peaceful' | 'chaotic' | 'anxious' | 'happy' | 'neutral';

export interface DreamEntry {
  id: string;
  title: string;
  date: string;
  description: string;
  type: DreamType;
  lucidity: number; // 1 to 5
  mood: MoodType;
  tags: string[];
}

export interface DreamStats {
  totalCount: number;
  typeCounts: Record<DreamType, number>;
  moodCounts: Record<MoodType, number>;
  averageLucidity: number;
  commonTags: { tag: string; count: number }[];
}
