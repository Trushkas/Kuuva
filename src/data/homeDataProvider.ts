export type HomeSummary = { sampleMode: boolean; recentItemCount: number };
export type HomeDataProvider = { getHomeSummary: () => Promise<HomeSummary> };
const mockHomeSummary: HomeSummary = { sampleMode: true, recentItemCount: 1 };
export const getHomeSummary = (): Promise<HomeSummary> => Promise.resolve(mockHomeSummary);
