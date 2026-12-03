import { ApplicationError } from '../../../common/application-error';
import type { ChildSchool } from './user.entity';

export function hasSchoolInput(input: ChildSchool): boolean {
  return input.schoolStatus !== undefined || input.elemGrade !== undefined || input.schoolYear !== undefined;
}

export function validatedSchool(input: ChildSchool, previous?: ChildSchool): ChildSchool {
  if (!hasSchoolInput(input)) return {};
  const schoolStatus = input.schoolStatus === undefined ? previous?.schoolStatus : input.schoolStatus;
  const elemGrade = input.elemGrade === undefined
    ? schoolStatus === 'elementary' ? previous?.elemGrade : null
    : input.elemGrade;
  const schoolYear = input.schoolYear === undefined
    ? schoolStatus == null ? null : previous?.schoolYear
    : input.schoolYear;
  const known = schoolStatus === 'elementary' || schoolStatus === 'pre_elementary' ||
    schoolStatus === 'post_elementary' || schoolStatus === 'other';
  const validYear = typeof schoolYear === 'number' && Number.isInteger(schoolYear) &&
    schoolYear >= 1900 && schoolYear <= 9999;
  const validGrade = typeof elemGrade === 'number' && Number.isInteger(elemGrade) &&
    elemGrade >= 1 && elemGrade <= 6;
  if (schoolStatus == null ? elemGrade != null || schoolYear != null
    : !known || !validYear || (schoolStatus === 'elementary' ? !validGrade : elemGrade != null)) {
    throw new ApplicationError('INVALID_CHILD_SCHOOL', '학교 정보를 확인해 주세요.', 400);
  }
  return { schoolStatus: schoolStatus ?? null, elemGrade: elemGrade ?? null, schoolYear: schoolYear ?? null };
}
