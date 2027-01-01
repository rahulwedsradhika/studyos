import React from 'react';
import { PictureCard } from './study/StudyKit';

export default function StudentCourseCard({ course, index = 0 }) {
  return <PictureCard to={`/subjects/${course._id || course.id}`} img={course.img} index={index}
    eyebrow={course.categoryID?.name} title={course.name} note={course.detail} action="Open course" />;
}
