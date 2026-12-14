import fs from 'fs';

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Pratyaksh Ayurveda - Student Portal</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/x-icon" href="/favicon.png">
  
  <!-- Fonts -->
  <link href="https://fonts.googleapis.com/css?family=IBM+Plex+Sans:100,200,300,400,500,600,700|Rubik:300,400,500,700,900&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.2.0/css/all.min.css">

  <!-- Core Theme Stylesheets -->
  <link rel="stylesheet" href="/assets/css/vendors_css.css">
  <link rel="stylesheet" href="/assets/css/style.css">
  <link rel="stylesheet" href="/assets/css/skin_color.css">
  
  <!-- Icon Libraries -->
  <link rel="stylesheet" href="/assets/icons/font-awesome/css/font-awesome.css">
  <link rel="stylesheet" href="/assets/icons/themify-icons/themify-icons.css">
  <link rel="stylesheet" href="/assets/icons/glyphicons/glyphicon.css">
  <link rel="stylesheet" href="/assets/icons/Ionicons/css/ionicons.css">
  <link rel="stylesheet" href="/assets/icons/iconsmind/style.css">
  
  <style>
    body {
      font-family: 'IBM Plex Sans', sans-serif;
      background-color: #fafafa;
    }
    .dashboardCard img {
      max-height: 180px;
      object-fit: cover;
      cursor: pointer;
      border-radius: 4px;
      transition: transform 0.3s;
    }
    .dashboardCard img:hover {
      transform: scale(1.03);
    }
    .box.bg-primary-light {
      background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%) !important;
      border-left: 5px solid #f57105 !important;
      border-radius: 10px;
    }
    .multinav-scroll {
      overflow-y: auto;
    }
    .sidebar-menu li a.active,
    .sidebar-menu li a:hover {
      color: #f57105 !important;
      background: rgba(245, 113, 5, 0.08);
    }
  </style>
</head>
<body class="hold-transition light-skin sidebar-mini theme-primary fixed">
<div class="wrapper">

  <!-- =============================================== -->
  <!-- 1. AUTHENTIC APP-STUDENT-HEADER -->
  <!-- =============================================== -->
  <header class="main-header">
    <div class="d-flex align-items-center logo-box justify-content-start">
      <a href="#" class="waves-effect waves-light nav-link d-none d-md-inline-block mx-10 push-btn bg-transparent" data-toggle="push-menu" role="button">
        <span class="icon-Align-left"><span class="path1"></span><span class="path2"></span><span class="path3"></span></span>
      </a>
      <a href="/#/" class="logo">
        <div class="logo-lg">
          <span class="light-logo"><img src="/assets/images/logo-dark-text.png" alt="logo" height="32"></span>
          <span class="dark-logo"><img src="/assets/images/logo-light-text.png" alt="logo" height="32"></span>
        </div>
      </a>
    </div>

    <nav class="navbar navbar-static-top">
      <div class="app-menu">
        <ul class="header-megamenu nav">
          <li class="btn-group nav-item d-md-none">
            <a href="#" class="waves-effect waves-light nav-link push-btn" data-toggle="push-menu" role="button">
              <span class="icon-Align-left"><span class="path1"></span><span class="path2"></span><span class="path3"></span></span>
            </a>
          </li>
          <li class="btn-group nav-item d-none d-xl-inline-block">
            <a href="javascript:void(0)" class="waves-effect waves-light nav-link svg-bt-icon" title="Toggle Theme" onclick="document.body.classList.toggle('dark-theme')">
              <i class="icon-Chat"><span class="path1"></span><span class="path2"></span></i>
            </a>
          </li>
          <li class="btn-group nav-item d-none d-xl-inline-block">
            <a href="javascript:void(0)" class="waves-effect waves-light nav-link svg-bt-icon" title="Mailbox">
              <i class="icon-Mailbox"></i>
            </a>
          </li>
          <li class="btn-group nav-item d-none d-xl-inline-block">
            <a href="javascript:void(0)" class="waves-effect waves-light nav-link svg-bt-icon" title="Taskboard">
              <i class="icon-Clipboard-check"></i>
            </a>
          </li>
          <li class="btn-group nav-item">
            <a href="/#/" class="gotoWeb waves-effect waves-light nav-link svg-bt-icon" title="go to website" style="width: 100%; font-size: 1rem;">
              <img src="/assets/images/webimg.png" alt="" style="height: 29px; width: 29px; margin-top: -3.5px;">
              <span class="ms-2 d-none d-md-inline fw-bold text-dark">Public Website</span>
            </a>
          </li>
        </ul>
      </div>

      <div class="navbar-custom-menu r-side">
        <ul class="nav navbar-nav">
          <li class="btn-group nav-item d-lg-inline-flex d-none">
            <a href="#" class="waves-effect waves-light nav-link full-screen" data-provide="fullscreen" title="Full Screen">
              <i class="icon-Expand-arrows"><span class="path1"></span><span class="path2"></span></i>
            </a>
          </li>
          <li class="btn-group d-lg-inline-flex d-none">
            <div class="search-bx mx-5">
              <form>
                <div class="input-group">
                  <input type="search" class="form-control" placeholder="Search courses, tests..." aria-label="Search">
                  <div class="input-group-append">
                    <button class="btn" type="submit"><i class="ti-search"></i></button>
                  </div>
                </div>
              </form>
            </div>
          </li>
          <li class="dropdown notifications-menu">
            <a href="#" class="waves-effect waves-light dropdown-toggle" data-bs-toggle="dropdown" title="Notifications">
              <i class="glyphicon glyphicon-bell"></i>
            </a>
          </li>
          <!-- User Profile & Logout Dropdown -->
          <li class="dropdown user user-menu">
            <a href="#" class="waves-effect waves-light dropdown-toggle" data-bs-toggle="dropdown" title="User">
              <i class="icon-User"><span class="path1"></span><span class="path2"></span></i>
            </a>
            <ul class="dropdown-menu animated flipInX">
              <li class="user-body">
                <a class="dropdown-item" href="#/student/edit-student-profile"><i class="ti-user text-muted me-2"></i> Edit Profile</a>
                <a class="dropdown-item" href="#/student/purchaseHistory"><i class="ti-settings text-muted me-2"></i> Purchase History</a>
                <div class="dropdown-divider"></div>
                <a class="dropdown-item" href="/#/"><i class="ti-lock text-muted me-2"></i> Log Out</a>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </nav>
  </header>

  <!-- =============================================== -->
  <!-- 2. AUTHENTIC APP-STUDENT-SIDENAV -->
  <!-- =============================================== -->
  <aside class="main-sidebar">
    <section class="sidebar position-relative">
      <div class="multinav">
        <div class="multinav-scroll" style="height: 100%;">
          <ul class="sidebar-menu" data-widget="tree">
            <li class="active">
              <a href="#/student/dashboard" class="active">
                <i class="icon-Layout-grid"><span class="path1"></span><span class="path2"></span></i>
                <span>Dashboard</span>
              </a>
            </li>
            <li>
              <a href="#/student/courses">
                <i class="icon-Layout-grid"><span class="path1"></span><span class="path2"></span></i>
                <span>My Courses</span>
              </a>
            </li>
            <li>
              <a href="#/student/student-tests">
                <i class="icon-Layout-grid"><span class="path1"></span><span class="path2"></span></i>
                <span>My Tests </span>
              </a>
            </li>
            <li>
              <a href="#/student/learn-live">
                <i class="icon-Layout-grid"><span class="path1"></span><span class="path2"></span></i>
                <span>Learn LiVE </span>
              </a>
            </li>
            <li>
              <a href="#/student/student-my-task">
                <i class="icon-Layout-grid"><span class="path1"></span><span class="path2"></span></i>
                <span>My Task </span>
              </a>
            </li>
            <li>
              <a href="#/student/my-performance">
                <i class="icon-Layout-grid"><span class="path1"></span><span class="path2"></span></i>
                <span>My Performance </span>
              </a>
            </li>
            <li>
              <a href="#/student/purchaseHistory">
                <i class="icon-Layout-grid"><span class="path1"></span><span class="path2"></span></i>
                <span>Purchase History </span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div class="sidebar-footer">
        <a href="javascript:void(0)" class="link text-danger text-decoration-none" title="Settings" data-bs-toggle="tooltip">
          <span class="icon-Settings-2 fs-30"></span>
        </a>
      </div>
    </section>
  </aside>

  <!-- =============================================== -->
  <!-- 3. AUTHENTIC APP-STUDENTDASHBOARD -->
  <!-- =============================================== -->
  <div class="content-wrapper">
    <div class="container-full">
      <section class="content">

        <!-- Welcome Banner (Decompiled Ivy AST) -->
        <div class="row align-items-end mb-4">
          <div class="col-xl-12 col-12">
            <div class="box bg-primary-light p-4 shadow-sm">
              <div class="box-body p-xl-0">
                <div class="row align-items-center">
                  <div class="col-12 col-lg-3 text-center">
                    <img src="/assets/images/svg-icon/custom-14.svg" alt="" style="max-height: 160px;">
                  </div>
                  <div class="col-12 col-lg-9">
                    <h2 class="fw-bold text-dark mb-1">Hello Local Learner, Welcome!</h2>
                    <p class="text-dark mb-0 fs-16 fw-semibold"> Let's Learn Logically </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 4 Authentic Category Cards (Decompiled Ivy AST) -->
        <div class="row product-img index g-4">
          
          <!-- Category 1: AIAPGET -->
          <div class="col-md-12 col-lg-3">
            <div class="box box-solid box-inverse box-info bh h-100 shadow-sm border bg-white rounded-3 overflow-hidden">
              <div class="box-header with-border bg-light p-3 border-bottom">
                <h4 class="box-title mb-0">
                  <strong class="text-dark"> AIAPGET </strong>
                </h4>
              </div>
              <div class="box-body dashboardCard p-3 text-center d-flex flex-column justify-content-between h-100">
                <div>
                  <img src="/assets/website-assets/img/cources-icon.svg" class="card-img-top img-responsive img mb-3" style="height: 140px; width: 100%; object-fit: contain;">
                  <p class="card-text pt-2 text-muted small" style="min-height: 48px;">Complete AIAPGET PG Entrance Preparation with Classical Samhita Commentaries</p>
                </div>
                <div class="pt-3">
                  <a href="#/student/courses/69f30e0ba08eda4f22febd84" class="btn btn-primary w-100 fw-bold">Explore Courses</a>
                </div>
              </div>
            </div>
          </div>

          <!-- Category 2: BAMS -->
          <div class="col-md-12 col-lg-3">
            <div class="box box-solid box-inverse box-info bh h-100 shadow-sm border bg-white rounded-3 overflow-hidden">
              <div class="box-header with-border bg-light p-3 border-bottom">
                <h4 class="box-title mb-0">
                  <strong class="text-dark"> BAMS Professional </strong>
                </h4>
              </div>
              <div class="box-body dashboardCard p-3 text-center d-flex flex-column justify-content-between h-100">
                <div>
                  <img src="/assets/website-assets/img/gratuate-icon.svg" class="card-img-top img-responsive img mb-3" style="height: 140px; width: 100%; object-fit: contain;">
                  <p class="card-text pt-2 text-muted small" style="min-height: 48px;">BAMS 1st, 2nd, 3rd & Final Professional NCISM Academic Curriculum</p>
                </div>
                <div class="pt-3">
                  <a href="#/student/courses/69f30e0ba08eda4f22febd85" class="btn btn-primary w-100 fw-bold">Explore Courses</a>
                </div>
              </div>
            </div>
          </div>

          <!-- Category 3: Medical Officer & State PSC -->
          <div class="col-md-12 col-lg-3">
            <div class="box box-solid box-inverse box-info bh h-100 shadow-sm border bg-white rounded-3 overflow-hidden">
              <div class="box-header with-border bg-light p-3 border-bottom">
                <h4 class="box-title mb-0">
                  <strong class="text-dark"> Ayurvedic Medical Officer </strong>
                </h4>
              </div>
              <div class="box-body dashboardCard p-3 text-center d-flex flex-column justify-content-between h-100">
                <div>
                  <img src="/assets/website-assets/img/pencil-icon.svg" class="card-img-top img-responsive img mb-3" style="height: 140px; width: 100%; object-fit: contain;">
                  <p class="card-text pt-2 text-muted small" style="min-height: 48px;">State PSC AMO, UPSC MO, and Community Health Officer Target Batches</p>
                </div>
                <div class="pt-3">
                  <a href="#/student/courses/69f30e0ba08eda4f22febd86" class="btn btn-primary w-100 fw-bold">Explore Courses</a>
                </div>
              </div>
            </div>
          </div>

          <!-- Category 4: Clinical Ayurveda & Practicing Vaidya -->
          <div class="col-md-12 col-lg-3">
            <div class="box box-solid box-inverse box-info bh h-100 shadow-sm border bg-white rounded-3 overflow-hidden">
              <div class="box-header with-border bg-light p-3 border-bottom">
                <h4 class="box-title mb-0">
                  <strong class="text-dark"> Clinical Practice & Vaidya </strong>
                </h4>
              </div>
              <div class="box-body dashboardCard p-3 text-center d-flex flex-column justify-content-between h-100">
                <div>
                  <img src="/assets/website-assets/img/join.png" class="card-img-top img-responsive img mb-3" style="height: 140px; width: 100%; object-fit: contain;">
                  <p class="card-text pt-2 text-muted small" style="min-height: 48px;">Practical Panchakarma, Nadi Pariksha, and Clinical Case Masterclasses</p>
                </div>
                <div class="pt-3">
                  <a href="#/student/courses/69f30e0ba08eda4f22febd87" class="btn btn-primary w-100 fw-bold">Explore Courses</a>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  </div>

  <!-- =============================================== -->
  <!-- 4. AUTHENTIC APP-STUDENT-FOOTER -->
  <!-- =============================================== -->
  <footer class="main-footer bg-white border-top p-3 text-center text-md-start">
    <div class="pull-right d-none d-sm-inline-block float-end">
      <ul class="nav nav-primary nav-dotted nav-dot-separated justify-content-center justify-content-md-end">
        <li class="nav-item"><a class="nav-link text-muted" href="#">FAQ</a></li>
        <li class="nav-item"><a class="nav-link text-muted" href="#">Help</a></li>
      </ul>
    </div>
    <span class="text-muted">&copy; 2024 <a href="http://pratyakshayurveda.in" class="text-dark fw-bold text-decoration-none">Pratyaksh Ayurveda</a>. All Rights Reserved. Powered by <a href="https://sarthaktech.in" class="text-muted text-decoration-none">Sarthak Tech</a>.</span>
  </footer>

</div>
</body>
</html>
`;

fs.writeFileSync('reference/original-student-dashboard/preview_student_dashboard.html', html, 'utf-8');
console.log('Saved preview_student_dashboard.html');

