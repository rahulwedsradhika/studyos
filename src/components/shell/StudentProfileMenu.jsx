import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import StudentAvatar from '../StudentAvatar';

/** Round profile button with a slowly turning ring. */
export default function StudentProfileMenu() {
  const { user } = useAuth();
  return <Link to="/profile" className="hx-me" aria-label="Open your profile" title="My profile"><StudentAvatar user={user} size={34} /></Link>;
}
