export type ChildGender = 'female' | 'male' | 'unknown';

export type SchoolStatus = 'pre_elementary' | 'elementary' | 'post_elementary' | 'other';

export type ChildSchool = {
  schoolStatus?: SchoolStatus | null;
  elemGrade?: number | null;
  schoolYear?: number | null;
};

export type Child = ChildSchool & {
  id: string;
  nickname: string;
  birthDate: string;
  gender: ChildGender;
};

export type UserHomeAddress = {
  address: string;
  roadAddress?: string;
  jibunAddress?: string;
  detailAddress?: string;
  zonecode?: string;
  sido?: string;
  sigungu?: string;
  bname?: string;
  buildingName?: string;
};

export type User = {
  id: string;
  displayName: string;
  children: Child[];
  activeChildIds: string[];
  homeRegion: string;
  homeAddress?: UserHomeAddress;
  preferredLocalities: string[];
};

export type UserProfileInput = {
  id: string;
  displayName?: string;
};

export const currentUser: User = {
  id: 'local-parent-001',
  displayName: '',
  children: [],
  activeChildIds: [],
  homeRegion: '서울',
  preferredLocalities: [],
};

export function createUserProfile({
  displayName = '',
  id,
}: UserProfileInput): User {
  return {
    ...currentUser,
    id,
    displayName,
  };
}

export function isUserProfileComplete(user: User) {
  return user.displayName.trim().length > 0 && user.children.length > 0;
}

export function getSelectedChildren(user: User) {
  const selectedChildren = user.children.filter(child =>
    user.activeChildIds.includes(child.id),
  );

  return selectedChildren.length > 0 ? selectedChildren : user.children;
}

export function schoolYearForDate(day: string): number {
  return Number(day.slice(0, 4)) - Number(day.slice(5, 7) < '03');
}
