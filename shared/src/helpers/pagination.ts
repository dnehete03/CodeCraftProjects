export const parsePaginationParams = (queryPage?: any, queryLimit?: any) => {
  const page = Math.max(1, parseInt(queryPage as string, 10) || 1);
  const limit = Math.max(1, parseInt(queryLimit as string, 10) || 10);
  return { page, limit };
};
