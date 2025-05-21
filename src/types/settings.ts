
/**
 * Type definitions for AI settings
 */
export type AISettings = {
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  outlinePrompt: string;
  tagsContext: string;
  writingContext: string;
  summaryContext: string;
  outlineContext: string;
};

export const defaultSettings: AISettings = {
  tagsPrompt: '你是一个标签维度专家。请根据用户提供的作品类型和主题，从知识库中选择16-22个最适合的标签维度。这些标签将用于指导小说写作。请确保标签覆盖多个方面且相互配合。',
  writingPrompt: '你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。',
  summaryPrompt: '你是一个小说摘要专家。请根据提供的小说内容，创建一个简洁但全面的摘要。摘要应包含主要情节发展、人物关系和关键转折点，但不要包含过多细节。',
  outlinePrompt: '你是一个小说大纲专家。请根据上传的规则生成一个详细的小说大纲，包括章节安排、主要事件和角色发展。请确保大纲符合所有规则要求。',
  tagsContext: '',
  writingContext: '',
  summaryContext: '',
  outlineContext: '',
};
