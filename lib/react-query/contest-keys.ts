export const contestsKeys = {
  all: ['contests'] as const,
  preferences: (userId: string) => [...contestsKeys.all, 'preferences', userId] as const,
  userList: (userId: string) => [...contestsKeys.all, 'user-list', userId] as const,
  userDetail: (id: string) => [...contestsKeys.all, 'user-detail', id] as const,
  active: (userId: string) => [...contestsKeys.all, 'active', userId] as const,
  catalog: (filtersKey: string) => [...contestsKeys.all, 'catalog', filtersKey] as const,
  officialDetail: (id: string) => [...contestsKeys.all, 'official-detail', id] as const,
}
