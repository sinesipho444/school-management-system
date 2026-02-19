<script>
  import { onMount } from "svelte";

  import Login from "./pages/Login.svelte";
  import Layout from "./components/Layout.svelte";
  import Dashboard from "./pages/Dashboard.svelte";

  /* Students */
  import Students from "./pages/Students.svelte";
  import AddStudent from "./pages/AddStudent.svelte";
  import EditStudent from "./pages/EditStudent.svelte";
  import StudentDetail from "./pages/StudentDetail.svelte";
  import DeactivatedStudents from "./pages/students/DeactivatedStudents.svelte";

  /* Courses */
  import Courses from "./pages/courses/Courses.svelte";
  import AddCourse from "./pages/courses/AddCourse.svelte";
  import EditCourse from "./pages/courses/Editcourse.svelte";
  import CourseDetail from "./pages/courses/CourseDetail.svelte";
  import DeactivatedCourses from "./pages/courses/DeactivatedCourses.svelte";

  /* Fees */
  import Fees from "./pages/fees/Fees.svelte";
  import StudentCourseFees from "./pages/fees/StudentCourseFees.svelte";
  import ViewStudentFee from "./pages/fees/ViewStudentFee.svelte";
  import Quotation from "./pages/fees/Quotation.svelte";
  import QuotationInvoice from "./pages/fees/QuotationInvoice.svelte";

  let loggedIn = false;
  let user = null;

  let currentPage = null;
  let pageProps = {};

  onMount(async () => {
    const session = await window.api.getSession();
    if (session) {
      loggedIn = true;
      user = session;
      currentPage = "Dashboard";
    }
  });

  function handleLogin(e) {
    loggedIn = true;
    user = e.detail;
    currentPage = "Dashboard";
  }

  async function handleLogout() {
    loggedIn = false;
    user = null;
    currentPage = null;
    await window.api.logout();
  }

  function goTo(page, props = {}) {
    currentPage = page;
    pageProps = props;
  }
</script>

{#if !loggedIn}
  <Login on:login-success={handleLogin} />
{:else}
  <Layout {user} {goTo} on:logout={handleLogout}>
    {#if currentPage === "Dashboard"}
      <Dashboard {user} {goTo} />

      <!-- Students -->
    {:else if currentPage === "Students"}
      <Students {goTo} />
    {:else if currentPage === "DeactivatedStudents"}
      <DeactivatedStudents {goTo} />
    {:else if currentPage === "AddStudent"}
      <AddStudent {goTo} />
    {:else if currentPage === "EditStudent"}
      <EditStudent studentId={pageProps.id} {goTo} />
    {:else if currentPage === "StudentDetail"}
      <StudentDetail studentId={pageProps.id} {goTo} />

      <!-- Courses -->
    {:else if currentPage === "Courses"}
      <Courses {goTo} />
    {:else if currentPage === "AddCourse"}
      <AddCourse {goTo} />
    {:else if currentPage === "EditCourse"}
      <EditCourse courseId={pageProps.id} {goTo} />
    {:else if currentPage === "CourseDetail"}
      <CourseDetail courseId={pageProps.id} {goTo} />
    {:else if currentPage === "DeactivatedCourses"}
      <DeactivatedCourses {goTo} />

      <!-- Fees -->
    {:else if currentPage === "Fees"}
      <Fees {goTo} />
    {:else if currentPage === "StudentCourseFees"}
      <StudentCourseFees courseId={pageProps.courseId} {goTo} />
    {:else if currentPage === "ViewStudentFee"}
      <ViewStudentFee 
        studentUuid={pageProps.studentUuid} 
        courseId={pageProps.courseId} 
        {goTo} 
      />
      <!-- Quotation -->
    {:else if currentPage === "Quotation"}
      <Quotation {goTo} />
      {:else if currentPage === "QuotationInvoice"}
      <QuotationInvoice {goTo} />
    {/if}
  </Layout>
{/if}