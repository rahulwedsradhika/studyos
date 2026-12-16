// Pratyaksh Ayurveda session bootstrap for embedded AyuScholar — uses existing Pratyaksh student session
(function () {
  try {
    var learner = null;
    try { learner = JSON.parse(localStorage.getItem('ayur_local_learner') || 'null'); } catch (e) {}
    var studentId = (learner && learner.id) || 'local-scholar';
    var studentName = (learner && (learner.fullName || learner.full_name)) || 'Ayurveda Scholar';
    var studentEmail = (learner && learner.email) || '';
    var studentPhone = (learner && learner.phone) || '';

    localStorage.setItem('loggedInUser_', JSON.stringify({
      id: studentId,
      Name: studentName,
      Email: studentEmail,
      Mobile: studentPhone,
      batch: 'A',
      sToken: localStorage.getItem('ayur_auth_token') || '',
      College: 'Pratyaksh Ayurveda',
      State: 'India',
      status: 'Active',
      userType: 'Paid'
    }));
    localStorage.setItem('loggedInUserId_', JSON.stringify(studentId));
    localStorage.setItem('PhoneNumber_', JSON.stringify(studentPhone));
    localStorage.setItem('permisison_', JSON.stringify([{
      id: 'local-perm',
      batch: 'A',
      AIAPGETTest: true,
      Grand: true,
      Notes: true,
      Revision: true,
      category: 'ALL',
      categoryNewId: 'ALL'
    }]));

    var p = window.location.pathname;
    if (p === '/ayurscholar' || p === '/ayurscholar/' || p === '/ayurscholar/login' || p === '/ayurscholar/signup') {
      window.history.replaceState({}, '', '/ayurscholar/home');
    }
  } catch (e) {
    console.warn('local-bootstrap error:', e);
  }
})();
